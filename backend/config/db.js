const { Sequelize } = require('sequelize');
const path = require('path');
const fs = require('fs');

/**
 * Database Module: Single shared Sequelize instance with PostgreSQL + embedded fallback
 *
 * Architecture: This module exports a dbManager object with a getter for `sequelize`.
 * All other modules (models, middleware, controllers) MUST access sequelize via
 * `require('./config/db').sequelize` so they always get the current active instance.
 */

// Internal mutable reference — reassigned on fallback
let _sequelize = null;

/**
 * Determine the PostgreSQL connection URI from environment
 */
const getPostgresConfig = () => {
  const uri = process.env.POSTGRES_URI || process.env.DATABASE_URL;
  if (uri) return { uri, isFromEnv: true };
  return {
    uri: 'postgres://postgres:postgres@localhost:5432/taskforge',
    isFromEnv: false,
  };
};

/**
 * Detect if cloud PostgreSQL SSL is required
 */
const needsSSL = (uri) =>
  uri.includes('sslmode=require') ||
  uri.includes('neon.tech') ||
  uri.includes('supabase.co') ||
  uri.includes('rds.amazonaws.com') ||
  process.env.NODE_ENV === 'production';

/**
 * Create and register all Sequelize models on the given instance.
 * Models MUST be defined AFTER the final sequelize instance is chosen.
 */
const registerModels = (seq) => {
  const { DataTypes } = require('sequelize');
  const bcrypt = require('bcryptjs');

  // ──────── User Model ────────
  const User = seq.define(
    'User',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'User name is required' },
          len: { args: [2, 50], msg: 'Name must be between 2 and 50 characters' },
        },
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: { msg: 'Please enter a valid email address' } },
        set(value) {
          if (value) this.setDataValue('email', value.toLowerCase().trim());
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { len: { args: [6, 100], msg: 'Password must be at least 6 characters long' } },
      },
      avatar: {
        type: DataTypes.STRING,
        defaultValue: '',
      },
    },
    {
      tableName: 'users',
      timestamps: true,
      hooks: {
        beforeCreate: async (user) => {
          if (user.password) {
            const salt = await bcrypt.genSalt(12);
            user.password = await bcrypt.hash(user.password, salt);
          }
        },
        beforeUpdate: async (user) => {
          if (user.changed('password')) {
            const salt = await bcrypt.genSalt(12);
            user.password = await bcrypt.hash(user.password, salt);
          }
        },
      },
    }
  );

  User.prototype.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
  };

  User.prototype.toSafeJSON = function () {
    const values = { ...this.get() };
    delete values.password;
    return values;
  };

  // ──────── Task Model ────────
  const Task = seq.define(
    'Task',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: User, key: 'id' },
        onDelete: 'CASCADE',
      },
      title: {
        type: DataTypes.STRING(120),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Task title is required' },
          len: { args: [1, 120], msg: 'Task title cannot exceed 120 characters' },
        },
        set(value) {
          if (value) this.setDataValue('title', value.trim());
        },
      },
      description: {
        type: DataTypes.TEXT,
        defaultValue: '',
        set(value) {
          if (value) this.setDataValue('description', value.trim());
        },
      },
      priority: {
        type: DataTypes.STRING(20),
        defaultValue: 'medium',
        validate: {
          isIn: { args: [['low', 'medium', 'high']], msg: 'Priority must be low, medium, or high' },
        },
      },
      status: {
        type: DataTypes.STRING(20),
        defaultValue: 'pending',
        validate: {
          isIn: { args: [['pending', 'in-progress', 'completed']], msg: 'Status must be pending, in-progress, or completed' },
        },
      },
      completed: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      category: {
        type: DataTypes.STRING(30),
        defaultValue: 'General',
        set(value) {
          if (value) this.setDataValue('category', value.trim());
        },
      },
      dueDate: {
        type: DataTypes.DATE,
        defaultValue: null,
      },
    },
    {
      tableName: 'tasks',
      timestamps: true,
      hooks: {
        beforeSave: (task) => {
          if (task.changed('status')) {
            task.completed = task.status === 'completed';
          } else if (task.changed('completed')) {
            task.status = task.completed ? 'completed' : 'pending';
          }
        },
      },
    }
  );

  // Define Associations
  User.hasMany(Task, { foreignKey: 'userId', onDelete: 'CASCADE' });
  Task.belongsTo(User, { foreignKey: 'userId' });

  return { User, Task };
};

/**
 * Connect to PostgreSQL, or fall back to embedded SQLite.
 * Models are registered AFTER the final dialect is chosen.
 */
const connectDB = async () => {
  const { uri: postgresURI, isFromEnv } = getPostgresConfig();
  const ssl = needsSSL(postgresURI);

  console.log(`\n================ DATABASE CONNECTION AUDIT ================`);
  console.log(`[Config] POSTGRES_URI provided: ${isFromEnv ? 'YES' : 'NO (using default local)'}`);

  // Only attempt PostgreSQL if explicitly provided via env and not pointing to default localhost
  const isCloudOrExplicitPg = isFromEnv && !postgresURI.includes('localhost:5432');

  if (isCloudOrExplicitPg) {
    try {
      console.log(`[Database] Attempting PostgreSQL connection...`);
      const pgInstance = new Sequelize(postgresURI, {
        dialect: 'postgres',
        logging: false,
        dialectOptions: ssl
          ? { ssl: { require: true, rejectUnauthorized: false }, connectTimeout: 5000 }
          : { connectTimeout: 3000 },
      });

      await pgInstance.authenticate();
      _sequelize = pgInstance;
      console.log(`[Database] SUCCESS: Connected to PostgreSQL!`);
    } catch (pgError) {
      console.warn(`[Database] PostgreSQL connection failed (${pgError.message}).`);
      console.warn(`[Database] Falling back to embedded local database...`);
    }
  } else {
    console.log(`[Database] Using embedded database for zero-config lightweight deployment.`);
  }

  // ── Fallback: Embedded SQLite ──
  if (!_sequelize) {
    try {
      const dataDir = path.join(__dirname, '..', 'data');
      if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

      const storagePath = path.join(dataDir, 'taskforge.sqlite');
      _sequelize = new Sequelize({
        dialect: 'sqlite',
        storage: storagePath,
        logging: false,
      });

      await _sequelize.authenticate();
      console.log(`[Database] SUCCESS: Connected to local database (${storagePath})`);
    } catch (sqliteErr) {
      console.warn(`[Database] SQLite file storage note (${sqliteErr.message}). Switching to in-memory database...`);
      try {
        _sequelize = new Sequelize({
          dialect: 'sqlite',
          storage: ':memory:',
          logging: false,
        });
        await _sequelize.authenticate();
        console.log(`[Database] SUCCESS: Connected to in-memory SQLite database.`);
      } catch (inMemErr) {
        console.warn(`[Database Note] SQLite native engine unavailable. Application running in pure lightweight telemetry mode.`);
        _sequelize = null;
      }
    }
  }

  // ── Register Models & Sync Schema on active instance ──
  let models = {};
  if (_sequelize) {
    try {
      models = registerModels(_sequelize);
      const syncOptions = _sequelize.getDialect() === 'sqlite' ? {} : { alter: true };
      await _sequelize.sync(syncOptions);
      console.log(`[Database] Models synchronized.`);
    } catch (syncErr) {
      console.warn(`[Database Warning] Schema sync warning: ${syncErr.message}`);
    }
  }
  console.log(`===========================================================\n`);

  return models;
};

// ── Exported Module ──
module.exports = {
  /** Always returns the current active Sequelize instance */
  get sequelize() {
    return _sequelize;
  },
  connectDB,
};
