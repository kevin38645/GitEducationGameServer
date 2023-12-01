const express = require("express")
const mongoose = require("mongoose")
const fs = require("fs")
const bodyParser = require('body-parser');

const { GameDefaultDataModel, PlayerSaveDataModel } = require("./modelDesign");

const app = express()

//GameDefaultData
let defaultPlayerSaveData;

async function insertGameDefaultData() {
  const url = "mongodb://localhost:27017/GEG-database";

  try {
    await mongoose.connect(url, { useNewUrlParser: true, useUnifiedTopology: true })
    console.log('資料庫連接成功');

    const playerSaveData = fs.readFileSync("public/GameDefaultData/PlayerSaveData.json");
    defaultPlayerSaveData = JSON.parse(playerSaveData);
    await GameDefaultDataModel.findOneAndReplace(
      { "key": "player-save-data" },
      defaultPlayerSaveData
    )
    console.log("資料庫初始化成功！");

  } catch (err) {
    console.log("err! : " + err);
  }
}

insertGameDefaultData();

// 使用 body-parser 中間件來解析 application/x-www-form-urlencoded 格式的數據
// 這是獲取WWWform必要的解析
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => res.send('Hello World!'))


app.get('/getData', function (req, res) {
  console.log("GET getData");
  let jsonData = {
    "userID": "123",
    "userName": "testName",
    "win": 20,
    "arrList": [
      { name: "foo", value: 1.2 },
      { name: "hah", value: 66.23 },
      { name: "vsvs", value: 44.33 },
    ]
  }
  res.json(jsonData);
})

app.post('/postData', function (req, res) {
  console.log("POST postData");
  //console.log(req.body);
  let transfer = JSON.parse(req.body.playerSaveData);

  GameDefaultDataModel.create((
    {
      key: "player-save-data",
      data: transfer,
    }
  ))

  console.log(transfer);


})

app.post('/signUp', function (req, res) {
  console.log("POST signUp");
  const { username, password } = req.body;

  PlayerSaveDataModel.findOne({ username: username })
    .then((result) => {
      if (!result) {
        PlayerSaveDataModel.create(
          {
            "username": username,
            "password": password,
            "saveData": defaultPlayerSaveData.data
          }
        )
        res.json({ status: "successful" })
      } else {
        res.json({ status: "already sign up" })
      }
    })
})

app.post('/login', function (req, res) {
  console.log("GET login");
  const { username, password } = req.body;

  PlayerSaveDataModel.findOne({ username: username })
    .then((result) => {
      if (!result) {
        res.json({ status: "username not found" })
      } else {
        if (result.password != password) {
          res.json({ status: "password incorrect" })
        } else {
          res.json(
            {
              status: "successful",
              playerSaveData: result.saveData
            }
          )
        }
      }
    })
})

app.listen(5050, "0.0.0.0", (err) => {
  if (!err) { console.log("connect 5050") }
  else console.log(err);
})

// 應用程序關閉時斷開連接
app.on('close', () => {
  mongoose.disconnect();
  console.log('Database connection closed.');
});