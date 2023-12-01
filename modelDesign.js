const mongoose = require('mongoose')

const genericDataSchema = new mongoose.Schema({
  key: { type: String },
  data: mongoose.Schema.Types.Mixed,
});

const PlayerSaveDataSchema = new mongoose.Schema({
  username: { type: String },
  password: { type: String },
  saveData: mongoose.Schema.Types.Mixed,
});

const GameDefaultDataModel = mongoose.model('DefaultData', genericDataSchema);
const PlayerSaveDataModel = mongoose.model('PlayerSaveData', PlayerSaveDataSchema);


module.exports = {
  GameDefaultDataModel,
  PlayerSaveDataModel
}