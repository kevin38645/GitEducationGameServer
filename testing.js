//testing GET POST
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
  