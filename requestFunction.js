const {
  GameDefaultDataModel,
  PlayerSaveDataModel,
  GlobalLeaderBoardDataModel,
} = require("./modelDesign");

async function updateLeaderBoardData(newPlayerData) {
  try {
    const result = await GlobalLeaderBoardDataModel.findOne({
      leaderBoardType: "TotalScore",
    });

    let index = result.leaderBoardData.findIndex(
      (item) => item.playerName == newPlayerData.playerName
    );

    if (index != -1) {
      result.leaderBoardData[index] = newPlayerData;
    } else {
      result.leaderBoardData.push(newPlayerData);
    }

    await GlobalLeaderBoardDataModel.findOneAndUpdate(
      { leaderBoardType: "TotalScore" },
      { $set: { leaderBoardData: result.leaderBoardData } },
      { new: true }
    );
  } catch (error) {
    console.error("Error:", error);
  }
}

module.exports = {
  updateLeaderBoardData,
};
