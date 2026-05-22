const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../database.sqlite'),
  logging: false,
});

// ── Modelo: Usuario (medico y paciente) ───────────────────────────────────────
const Usuario = sequelize.define('Usuario', {
  id:        { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre:    { type: DataTypes.STRING,  allowNull: false },
  email:     { type: DataTypes.STRING,  allowNull: false, unique: true },
  password:  { type: DataTypes.STRING,  allowNull: false },
  rol:       { type: DataTypes.ENUM('medico', 'paciente', 'admin'), defaultValue: 'paciente' },
  documento: { type: DataTypes.STRING },
  telefono:  { type: DataTypes.STRING },
  especialidad: { type: DataTypes.STRING }, // solo para medicos
});

// ── Modelo: Cita ──────────────────────────────────────────────────────────────
const Cita = sequelize.define('Cita', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  fecha:       { type: DataTypes.DATEONLY, allowNull: false },
  hora:        { type: DataTypes.STRING,   allowNull: false },
  especialidad:{ type: DataTypes.STRING,   allowNull: false },
  motivo:      { type: DataTypes.TEXT },
  estado:      { type: DataTypes.ENUM('pendiente', 'confirmada', 'cancelada', 'completada'),
                 defaultValue: 'pendiente' },
  enlaceVideo: { type: DataTypes.STRING },
  notas:       { type: DataTypes.TEXT },
});

// ── Asociaciones ──────────────────────────────────────────────────────────────
Usuario.hasMany(Cita, { foreignKey: 'medicoId',    as: 'citasMedico' });
Usuario.hasMany(Cita, { foreignKey: 'pacienteId',  as: 'citasPaciente' });
Cita.belongsTo(Usuario, { foreignKey: 'medicoId',   as: 'medico' });
Cita.belongsTo(Usuario, { foreignKey: 'pacienteId', as: 'paciente' });

module.exports = { sequelize, Usuario, Cita };
