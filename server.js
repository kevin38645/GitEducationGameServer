const express = require("express");
const mongoose = require("mongoose");
const fs = require("fs");
const bodyParser = require("body-parser");
const {
  updateLeaderBoardData
} = require("./requestFunction")

const {
  GameDefaultDataModel,
  PlayerSaveDataModel,
  GlobalLeaderBoardDataModel,
} = require("./modelDesign");

const app = express();

//GameDefaultData
let defaultPlayerSaveData;

async function insertGameDefaultData() {
  const url = "mongodb://localhost:27017/GEG-database";

  try {
    await mongoose.connect(url, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("資料庫連接成功");

    const playerSaveData = fs.readFileSync(
      "public/GameDefaultData/PlayerSaveData.json"
    );
    defaultPlayerSaveData = JSON.parse(playerSaveData);
    await GameDefaultDataModel.findOneAndReplace(
      { key: "player-save-data" },
      defaultPlayerSaveData
    );

    console.log("資料庫初始化成功！");
  } catch (err) {
    console.log("err! : " + err);
  }
}

insertGameDefaultData();

// 使用 body-parser 中間件來解析 application/x-www-form-urlencoded 格式的數據
// 這是獲取WWWform必要的解析
app.use(bodyParser.urlencoded({ extended: true }));

app.get("/", (req, res) => res.send("Hello World!"));

app.get("/getGlobalLeaderBoardData", function (req, res) {
  console.log("Get getGlobalLeaderBoardData");
  const leaderBoardType = req.query.type;
  const stageName = req.query.stageName;

  if (leaderBoardType == "ClearStageBestRecord") {
    GlobalLeaderBoardDataModel.findOne({
      leaderBoardType: leaderBoardType,
      stageName: stageName,
    }).then((result) => {
      // playerScore descending, playerClearTime ascending
      let sortedData = result.leaderBoardData.sort(function (a, b) {
        return (
          b.playerScore - a.playerScore || a.playerClearTime - b.playerClearTime
        );
      });

      let place = 1;
      let placeList = [];
      for (let i = 0; i < sortedData.length; i++) {
        if (
          i > 0 &&
          sortedData[i].playerScore === sortedData[i - 1].playerScore &&
          sortedData[i].playerClearTime === sortedData[i - 1].playerClearTime
        ) {
          placeList.push(placeList[i - 1]);
        } else {
          placeList.push(place);
        }

        place++;
      }

      res.json({
        placeList: placeList,
        returnLeaderBoardData: sortedData,
      });
    });
  } else {
    GlobalLeaderBoardDataModel.findOne({
      leaderBoardType: leaderBoardType,
    }).then((result) => {
      let sortedData;
      let placeList = [];
      if (leaderBoardType == "GameProgress") {
        // gameProgress descending, playTime ascending
        sortedData = result.leaderBoardData.sort(function (a, b) {
          return b.gameProgress - a.gameProgress || a.playTime - b.playTime;
        });

        let place = 1;

        for (let i = 0; i < sortedData.length; i++) {
          if (
            i > 0 &&
            sortedData[i].gameProgress === sortedData[i - 1].gameProgress &&
            sortedData[i].playTime === sortedData[i - 1].playTime
          ) {
            placeList.push(placeList[i - 1]);
          } else {
            placeList.push(place);
          }

          place++;
        }
      } else if (leaderBoardType == "TotalScore") {
        // totalScore descending, playTime ascending
        sortedData = result.leaderBoardData.sort(function (a, b) {
          return b.totalScore - a.totalScore || a.playTime - b.playTime;
        });

        let place = 1;

        for (let i = 0; i < sortedData.length; i++) {
          if (
            i > 0 &&
            sortedData[i].totalScore === sortedData[i - 1].totalScore &&
            sortedData[i].playTime === sortedData[i - 1].playTime
          ) {
            placeList.push(placeList[i - 1]);
          } else {
            placeList.push(place);
          }

          place++;
        }
      }

      res.json({
        placeList: placeList,
        returnLeaderBoardData: sortedData,
      });
    });
  }
});

app.post("/UpdateGlobalLeaderBoardData", function (req, res) {
  console.log("POST UpdateGlobalLeaderBoardData");
  console.log(req.body);

  const { leaderBoardType } = req.body;
  switch (leaderBoardType) {
    case "GameProgress":
      //req.body;


      break;
    case "TotalScore":
      //req.body;
      const newPlayerData = {
        playerName: req.body.playerName,
        totalScore: parseInt(req.body.totalScore),
        playTime: parseInt(req.body.playTime),
      };
      
      updateLeaderBoardData(newPlayerData);

      //const result = await GlobalLeaderBoardDataModel.findOne({leaderBoardType: 'TotalScore'});
      //console.log(result.leaderBoardData);
      /*(err, foundDocument) => {
          if (err) {
            console.error('Error finding document:', err);
          } else {
            let index = foundDocument.leaderBoardData.findIndex((item)=> item.playerName == newPlayerData.playerName)
            if(index != -1){
              foundDocument.leaderBoardData[index] = newPlayerData;
            }else{
              foundDocument.leaderBoardData.push(newPlayerData);
            }
      
            // 保存更新後的文檔
            foundDocument.save((saveErr, savedDocument) => {
              if (saveErr) {
                console.error('Error saving document:', saveErr);
              } else {
                console.log('Document saved:', savedDocument);
              }
            });
          }
        }*/
      res.json({result: true})
      break;
    case "ClearStageBestRecord":
      break;

    
  }
});

app.post("/UpdatePlayerData", function (req, res) {
  console.log("POST UpdatePlayerData");
  //const { leaderBoardType } = req.body;
});

app.post("/signUp", function (req, res) {
  console.log("POST signUp");
  const { username, password } = req.body;

  PlayerSaveDataModel.findOne({ username: username }).then((result) => {
    if (!result) {
      PlayerSaveDataModel.create({
        username: username,
        password: password,
        saveData: defaultPlayerSaveData.data,
      });
      res.json({ status: "successful" });
    } else {
      res.json({ status: "already sign up" });
    }
  });
});

app.post("/login", function (req, res) {
  console.log("GET login");
  const { username, password } = req.body;

  PlayerSaveDataModel.findOne({ username: username }).then((result) => {
    if (!result) {
      res.json({ status: "username not found" });
    } else {
      if (result.password != password) {
        res.json({ status: "password incorrect" });
      } else {
        res.json({
          status: "successful",
          playerSaveData: result.saveData,
        });
      }
    }
  });
});

app.listen(5050, "0.0.0.0", (err) => {
  if (!err) {
    console.log("connect 5050");
  } else console.log(err);
});

// 應用程序關閉時斷開連接
app.on("close", () => {
  mongoose.disconnect();
  console.log("Database connection closed.");
});
