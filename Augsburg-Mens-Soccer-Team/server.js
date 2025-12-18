// server.js
// Backend server for the Augsburg Men's Soccer 2023 roster app.
// Uses Express for API endpoints and MySQL for storing players + info + stats.

var express = require("express");
var app = express();

// Serve any static files from the public dir
app.use(express.static("public"));

// This lets us parse JSON data from POST requests
app.use(express.json());

// Import mysql2 so we can connect to the MySQL database
var mysql = require("mysql2");

// MySQL connection settings (edit these to match your setup)
var DB_CONFIG = {
  host: "localhost",
  user: "leeaa6",
  password: "$311ay480",
  database: "lee_soccer"
};

// createConnection
// Makes a new database connection (same pattern as the lecture examples)
function createConnection() {
  var conn = mysql.createConnection(DB_CONFIG);
  conn.connect(function (err) {
    if (err) {
      console.log("Error connecting to MySQL:", err);
    }
  });
  return conn;
}

// GET /api/players
// Returns all player names (for the left roster list)
app.get("/api/players", getPlayers);
function getPlayers(req, res) {
  console.log("getPlayers called");

  var conn = createConnection();
  var sql = "select id, name from player order by name";

  conn.query(sql, function (err, rows) {
    if (err) {
      console.log("DB error:", err);
      res.send(JSON.stringify({ error: "Database error" }));
    } else {
      res.send(JSON.stringify(rows));
    }
    conn.end();
  });
}

// GET /api/player/:id
// Returns one player's information and stats
app.get("/api/player/:id", getPlayerById);
function getPlayerById(req, res) {
  console.log("getPlayerById called with id=" + req.params.id);

  var id = Number(req.params.id);
  var conn = createConnection();

  // Use JOIN so we can pull info + stats in one request
  var sql =
    "select player.id, player.name, information.position, information.class_year, information.hometown, information.jersey, " +
    "playerstats.games, playerstats.goals, playerstats.assists, playerstats.minutes " +
    "from player " +
    "inner join information on player.id = information.pid " +
    "inner join playerstats on player.id = playerstats.pid " +
    "where player.id = ?";

  conn.query(sql, [id], function (err, rows) {
    if (err) {
      console.log("DB error:", err);
      res.send(JSON.stringify({ error: "Database error" }));
    } else if (!rows || rows.length === 0) {
      res.send(JSON.stringify({ error: "Player not found" }));
    } else {
      res.send(JSON.stringify(rows[0]));
    }
    conn.end();
  });
}

// POST /api/player
// Adds a player (inserts into player, information, and playerstats)
app.post("/api/player", addPlayer);
function addPlayer(req, res) {
  console.log("addPlayer called");

  var name = String(req.body.name || "").trim();
  var position = String(req.body.position || "").trim();
  var classYear = String(req.body.class_year || "").trim();
  var hometown = String(req.body.hometown || "").trim();

  var jersey = Number(req.body.jersey);
  var games = Number(req.body.games);
  var goals = Number(req.body.goals);
  var assists = Number(req.body.assists);
  var minutes = Number(req.body.minutes);

  // Check that all text fields are filled out
  if (!name || !position || !classYear || !hometown) {
    res.send(JSON.stringify({ error: "Please fill out every box." }));
    return;
  }

  // Check that all number fields are valid whole numbers (0 or higher)
  var nums = [jersey, games, goals, assists, minutes];
  for (var i = 0; i < nums.length; i++) {
    if (!Number.isFinite(nums[i]) || !Number.isInteger(nums[i]) || nums[i] < 0) {
      res.send(JSON.stringify({ error: "Jersey, Games, Goals, Assists, and Minutes must be whole numbers (0 or higher)." }));
      return;
    }
  }

  var conn = createConnection();

  // First, find the lowest available ID (reuse deleted IDs)
  // Get all existing IDs and find the first gap starting from 1
  conn.query("select id from player order by id", function (err0, rows0) {
    if (err0) {
      console.log("DB error:", err0);
      res.send(JSON.stringify({ error: "Database error" }));
      conn.end();
      return;
    }

    var pid = 1;
    // Find the first gap in the sequence
    for (var i = 0; i < rows0.length; i++) {
      if (rows0[i].id === pid) {
        pid++;
      } else {
        break;
      }
    }

  // Use a transaction so all three inserts happen together
  // If any insert fails, rollback everything so we don't end up with half-saved data
    conn.beginTransaction(function (err) {
      if (err) {
        console.log("DB error:", err);
        res.send(JSON.stringify({ error: "Database error" }));
        conn.end();
        return;
      }

      conn.query("insert into player (id, name) values (?, ?)", [pid, name], function (err1, result1) {
        if (err1) {
          console.log("DB error:", err1);
          return conn.rollback(function () {
            res.send(JSON.stringify({ error: "Database error" }));
            conn.end();
          });
        }

        conn.query(
          "insert into information (pid, position, class_year, hometown, jersey) values (?, ?, ?, ?, ?)",
          [pid, position, classYear, hometown, jersey],
          function (err2) {
            if (err2) {
              console.log("DB error:", err2);
              return conn.rollback(function () {
                res.send(JSON.stringify({ error: "Database error" }));
                conn.end();
              });
            }

            conn.query(
              "insert into playerstats (pid, games, goals, assists, minutes) values (?, ?, ?, ?, ?)",
              [pid, games, goals, assists, minutes],
              function (err3) {
                if (err3) {
                  console.log("DB error:", err3);
                  return conn.rollback(function () {
                    res.send(JSON.stringify({ error: "Database error" }));
                    conn.end();
                  });
                }

                conn.commit(function (err4) {
                  if (err4) {
                    console.log("DB error:", err4);
                    return conn.rollback(function () {
                      res.send(JSON.stringify({ error: "Database error" }));
                      conn.end();
                    });
                  }

                  // Send back the new player id and name so the frontend can refresh and select it
                  res.send(JSON.stringify({ id: pid, name: name }));
                  conn.end();
                });
              }
            );
          }
        );
      });
    });
  });
}

// POST /api/player/update/:id
// Updates a player's information and stats
app.post("/api/player/update/:id", updatePlayer);
function updatePlayer(req, res) {
  console.log("updatePlayer called with id=" + req.params.id);

  var id = Number(req.params.id);
  var name = String(req.body.name || "").trim();
  var position = String(req.body.position || "").trim();
  var classYear = String(req.body.class_year || "").trim();
  var hometown = String(req.body.hometown || "").trim();

  var jersey = Number(req.body.jersey);
  var games = Number(req.body.games);
  var goals = Number(req.body.goals);
  var assists = Number(req.body.assists);
  var minutes = Number(req.body.minutes);

  // Check that all text fields are filled out
  if (!name || !position || !classYear || !hometown) {
    res.send(JSON.stringify({ error: "Please fill out every box." }));
    return;
  }

  // Check that all number fields are valid whole numbers (0 or higher)
  var nums = [jersey, games, goals, assists, minutes];
  for (var i = 0; i < nums.length; i++) {
    if (!Number.isFinite(nums[i]) || !Number.isInteger(nums[i]) || nums[i] < 0) {
      res.send(JSON.stringify({ error: "Jersey, Games, Goals, Assists, and Minutes must be whole numbers (0 or higher)." }));
      return;
    }
  }

  var conn = createConnection();

  // Use a transaction so all three updates happen together
  conn.beginTransaction(function (err) {
    if (err) {
      console.log("DB error:", err);
      res.send(JSON.stringify({ error: "Database error" }));
      conn.end();
      return;
    }

    // Update player name
    conn.query("update player set name = ? where id = ?", [name, id], function (err1) {
      if (err1) {
        console.log("DB error:", err1);
        return conn.rollback(function () {
          res.send(JSON.stringify({ error: "Database error" }));
          conn.end();
        });
      }

      // Update information table
      conn.query(
        "update information set position = ?, class_year = ?, hometown = ?, jersey = ? where pid = ?",
        [position, classYear, hometown, jersey, id],
        function (err2) {
          if (err2) {
            console.log("DB error:", err2);
            return conn.rollback(function () {
              res.send(JSON.stringify({ error: "Database error" }));
              conn.end();
            });
          }

          // Update playerstats table
          conn.query(
            "update playerstats set games = ?, goals = ?, assists = ?, minutes = ? where pid = ?",
            [games, goals, assists, minutes, id],
            function (err3) {
              if (err3) {
                console.log("DB error:", err3);
                return conn.rollback(function () {
                  res.send(JSON.stringify({ error: "Database error" }));
                  conn.end();
                });
              }

              conn.commit(function (err4) {
                if (err4) {
                  console.log("DB error:", err4);
                  return conn.rollback(function () {
                    res.send(JSON.stringify({ error: "Database error" }));
                    conn.end();
                  });
                }

                res.send(JSON.stringify({ id: id, name: name }));
                conn.end();
              });
            }
          );
        }
      );
    });
  });
}

// POST /api/player/delete/:id
// Deletes a player from all three tables
app.post("/api/player/delete/:id", deletePlayer);
function deletePlayer(req, res) {
  console.log("deletePlayer called with id=" + req.params.id);

  var id = Number(req.params.id);
  var conn = createConnection();

  // Use a transaction so all three deletes happen together
  conn.beginTransaction(function (err) {
    if (err) {
      console.log("DB error:", err);
      res.send(JSON.stringify({ error: "Database error" }));
      conn.end();
      return;
    }

    // Delete from playerstats first (foreign key references)
    conn.query("delete from playerstats where pid = ?", [id], function (err1) {
      if (err1) {
        console.log("DB error:", err1);
        return conn.rollback(function () {
          res.send(JSON.stringify({ error: "Database error" }));
          conn.end();
        });
      }

      // Delete from information
      conn.query("delete from information where pid = ?", [id], function (err2) {
        if (err2) {
          console.log("DB error:", err2);
          return conn.rollback(function () {
            res.send(JSON.stringify({ error: "Database error" }));
            conn.end();
          });
        }

        // Delete from player table last
        conn.query("delete from player where id = ?", [id], function (err3) {
          if (err3) {
            console.log("DB error:", err3);
            return conn.rollback(function () {
              res.send(JSON.stringify({ error: "Database error" }));
              conn.end();
            });
          }

          conn.commit(function (err4) {
            if (err4) {
              console.log("DB error:", err4);
              return conn.rollback(function () {
                res.send(JSON.stringify({ error: "Database error" }));
                conn.end();
              });
            }

            res.send(JSON.stringify({ success: true }));
            conn.end();
          });
        });
      });
    });
  });
}

// Start the server on port 5175
app.listen(5175, "0.0.0.0", function () {
  console.log("Server is running on port 5175");
});


