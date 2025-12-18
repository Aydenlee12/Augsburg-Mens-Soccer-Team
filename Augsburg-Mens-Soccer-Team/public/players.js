/*
 * players.js
 * Augsburg Men's Soccer 2023 - Players page
 * This file contains all the frontend functions that make players.html work.
 * It sends requests to server.js, which gets data from the MySQL database.
 */

// Call the main function once the page finishes loading
$(pageLoadedMain);

// Store the currently selected player id
var currentPlayerId = null;

/*
 * pageLoadedMain
 * This is the starting point - it runs when the DOM is ready.
 * It loads all player names into the roster list so users can click them.
 * It also registers the button handlers for the Add Player modal.
 */
function pageLoadedMain() {
  loadPlayerNamesIntoRoster();

  // Modal open/close buttons
  $("#open-add-player").click(openModal);
  $("#close-add-player").click(closeModal);
  $("#cancel-add-player").click(closeModal);

  // Close modal if user clicks the dark background
  $("#add-player-modal").click(function (e) {
    if (e.target === this) closeModal();
  });

  // Close modal with Escape
  $(document).keydown(function (e) {
    if (e.key === "Escape" && $("#add-player-modal").hasClass("open")) closeModal();
  });

  // Save button (form submit)
  $("#add-player-form").submit(savePlayer);

  // Edit/Delete button handlers
  $("#edit-player-btn").click(openEditModal);
  $("#delete-player-btn").click(openDeleteConfirm);

  // Edit modal handlers
  $("#close-edit-player").click(closeEditModal);
  $("#cancel-edit-player").click(closeEditModal);
  $("#edit-player-form").submit(saveEdit);

  // Close edit modal if user clicks the dark background
  $("#edit-player-modal").click(function (e) {
    if (e.target === this) closeEditModal();
  });

  // Delete confirmation handlers
  $("#close-delete-confirm").click(closeDeleteConfirm);
  $("#cancel-delete").click(closeDeleteConfirm);
  $("#confirm-delete").click(confirmDelete);

  // Close delete modal if user clicks the dark background
  $("#delete-confirm-modal").click(function (e) {
    if (e.target === this) closeDeleteConfirm();
  });
}

// setSelected highlights the chosen player on the left roster list
function setSelected(buttonEl) {
  $(".player-item").removeClass("selected");
  $(buttonEl).addClass("selected");
}

// showPlayer fills the right-side panels with info + stats
function showPlayer(p) {
  $("#info-name").text(p.name || "—");
  $("#info-position").text(p.position || "—");
  $("#info-class").text(p.class_year || "—");
  $("#info-hometown").text(p.hometown || "—");
  $("#info-jersey").text(p.jersey != null ? p.jersey : "—");

  // For stats, show 0 if the value is 0, otherwise show dash if null/undefined
  $("#stat-games").text(p.games != null ? p.games : "—");
  $("#stat-goals").text(p.goals != null ? p.goals : "—");
  $("#stat-assists").text(p.assists != null ? p.assists : "—");
  $("#stat-minutes").text(p.minutes != null ? p.minutes : "—");
}

/*
 * loadPlayer
 * Sends a request to get one player's info/stats and then displays it.
 */
function loadPlayer(id) {
  currentPlayerId = id;
  console.log("Sending request to /api/player/" + id);

  var xhr = new XMLHttpRequest();
  xhr.addEventListener("load", function () {
    console.log("Player callback");
    console.log("Response is " + this.response);

    var p = {};
    try {
      p = JSON.parse(this.response);
    } catch (e) {
      p = { error: "Bad JSON from server" };
    }

    if (p && p.error) {
      $("#info-name").text(p.error);
    } else {
      showPlayer(p);
    }
  });

  xhr.open("GET", "/api/player/" + id);
  xhr.send();
  console.log("Done sending request to /api/player/" + id);
}

/*
 * loadPlayerNamesIntoRoster
 * Gets all player names from the database and puts them in the left roster list.
 * When you click a player, it calls onPlayerSelect to load that player's details.
 */
function loadPlayerNamesIntoRoster(selectedId) {
  console.log("Sending request to /api/players");
  var xhr = new XMLHttpRequest();

  xhr.addEventListener("load", function () {
    console.log("Roster callback");
    console.log("Response is " + this.response);

    var rows = [];
    try {
      rows = JSON.parse(this.response);
    } catch (e) {
      rows = [];
    }

    // Clear the old roster before rebuilding it
    $("#roster-list").empty();

    var didSelect = false;

    rows.forEach(function (row, idx) {
      // Make a button for each player name
      var $btn = $("<button>");
      $btn.addClass("player-item");
      $btn.text(row.name);

      // Store the id so we can read it in onPlayerSelect
      $btn.data("playerId", row.id);
      $btn.click(onPlayerSelect);

      $("#roster-list").append($btn);

      // Auto-select a specific player if requested (used after saving)
      if (selectedId && row.id === selectedId) {
        didSelect = true;
        setSelected($btn);
        loadPlayer(row.id);
      } else if (!selectedId && idx === 0) {
        setSelected($btn);
        loadPlayer(row.id);
      }
    });

    if (selectedId && !didSelect && rows.length > 0) {
      $("#roster-list .player-item").first().click();
    }
  });

  xhr.open("GET", "/api/players");
  xhr.send();
  console.log("Done sending request to /api/players");
} // end loadPlayerNamesIntoRoster

/*
 * onPlayerSelect
 * Runs when a user clicks a name in the roster list.
 * It reads the player id from the clicked element and loads the player.
 */
function onPlayerSelect() {
  var id = $(this).data("playerId");
  setSelected(this);
  loadPlayer(id);
}

// openModal shows the Add Player modal
function openModal() {
  hideFormError();
  $("#add-player-modal").addClass("open").attr("aria-hidden", "false");
  $("#ap-name").focus();
}

// closeModal hides the Add Player modal and clears the form
function closeModal() {
  hideFormError();
  $("#add-player-form")[0].reset();
  $("#add-player-modal").removeClass("open").attr("aria-hidden", "true");
}

// showFormError displays an error message inside the modal
function showFormError(msg) {
  $("#add-player-error").text(msg).addClass("show");
}

// hideFormError clears/hides the modal error area
function hideFormError() {
  $("#add-player-error").text("").removeClass("show");
}

// readRequiredText gets a text input and makes sure it's not empty
function readRequiredText(selector, label) {
  var v = String($(selector).val() || "").trim();
  if (!v) throw new Error("Please fill out " + label + ".");
  return v;
}

// readRequiredInt gets a number input and makes sure it's a whole number (0 or higher)
function readRequiredInt(selector, label) {
  var raw = String($(selector).val() || "").trim();
  if (raw === "") throw new Error("Please fill out " + label + ".");
  var n = Number(raw);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n < 0) {
    throw new Error(label + " must be a whole number (0 or higher).");
  }
  return n;
}

/*
 * savePlayer
 * Sends a POST request to add a new player to the database.
 * If it succeeds, it refreshes the roster and selects the new player.
 */
function savePlayer(e) {
  e.preventDefault();
  hideFormError();

  try {
    var data = {
      name: readRequiredText("#ap-name", "Name"),
      position: readRequiredText("#ap-position", "Position"),
      class_year: readRequiredText("#ap-class", "Class Year"),
      hometown: readRequiredText("#ap-hometown", "Hometown"),
      jersey: readRequiredInt("#ap-jersey", "Jersey"),
      games: readRequiredInt("#ap-games", "Games"),
      goals: readRequiredInt("#ap-goals", "Goals"),
      assists: readRequiredInt("#ap-assists", "Assists"),
      minutes: readRequiredInt("#ap-minutes", "Minutes")
    };

    $("#save-add-player").prop("disabled", true);

    var xhr = new XMLHttpRequest();
    xhr.addEventListener("load", function () {
      console.log("savePlayer response: " + this.response);

      var result = {};
      try {
        result = JSON.parse(this.response);
      } catch (e2) {
        result = { error: "Bad JSON from server" };
      }

      if (result && result.error) {
        showFormError(result.error);
      } else {
        closeModal();
        loadPlayerNamesIntoRoster(result.id);
      }

      $("#save-add-player").prop("disabled", false);
    });

    xhr.open("POST", "/api/player");
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.send(JSON.stringify(data));
  } catch (err) {
    showFormError(err.message || "Please fill out all fields.");
  }
}

// openEditModal opens the edit modal and fills it with the current player's data
function openEditModal() {
  if (!currentPlayerId) return;

  hideEditFormError();

  // Load current player data to fill the form
  var xhr = new XMLHttpRequest();
  xhr.addEventListener("load", function () {
    var p = {};
    try {
      p = JSON.parse(this.response);
    } catch (e) {
      showEditFormError("Could not load player data.");
      return;
    }

    if (p && p.error) {
      showEditFormError(p.error);
      return;
    }

    // Fill the form with current player data
    $("#ep-name").val(p.name || "");
    $("#ep-position").val(p.position || "");
    $("#ep-class").val(p.class_year || "");
    $("#ep-hometown").val(p.hometown || "");
    $("#ep-jersey").val(p.jersey != null ? p.jersey : "");
    $("#ep-games").val(p.games != null ? p.games : "");
    $("#ep-goals").val(p.goals != null ? p.goals : "");
    $("#ep-assists").val(p.assists != null ? p.assists : "");
    $("#ep-minutes").val(p.minutes != null ? p.minutes : "");

    $("#edit-player-modal").addClass("open").attr("aria-hidden", "false");
    $("#ep-name").focus();
  });

  xhr.open("GET", "/api/player/" + currentPlayerId);
  xhr.send();
}

// closeEditModal hides the edit modal and clears the form
function closeEditModal() {
  hideEditFormError();
  $("#edit-player-form")[0].reset();
  $("#edit-player-modal").removeClass("open").attr("aria-hidden", "true");
}

// showEditFormError displays an error message in the edit modal
function showEditFormError(msg) {
  $("#edit-player-error").text(msg).addClass("show");
}

// hideEditFormError clears/hides the edit modal error area
function hideEditFormError() {
  $("#edit-player-error").text("").removeClass("show");
}

// saveEdit sends a POST request to update the player
function saveEdit(e) {
  e.preventDefault();
  hideEditFormError();

  if (!currentPlayerId) {
    showEditFormError("No player selected.");
    return;
  }

  try {
    var data = {
      name: readRequiredText("#ep-name", "Name"),
      position: readRequiredText("#ep-position", "Position"),
      class_year: readRequiredText("#ep-class", "Class Year"),
      hometown: readRequiredText("#ep-hometown", "Hometown"),
      jersey: readRequiredInt("#ep-jersey", "Jersey"),
      games: readRequiredInt("#ep-games", "Games"),
      goals: readRequiredInt("#ep-goals", "Goals"),
      assists: readRequiredInt("#ep-assists", "Assists"),
      minutes: readRequiredInt("#ep-minutes", "Minutes")
    };

    $("#save-edit-player").prop("disabled", true);

    var xhr = new XMLHttpRequest();
    xhr.addEventListener("load", function () {
      console.log("saveEdit response: " + this.response);

      var result = {};
      try {
        result = JSON.parse(this.response);
      } catch (e2) {
        result = { error: "Bad JSON from server" };
      }

      if (result && result.error) {
        showEditFormError(result.error);
      } else {
        closeEditModal();
        loadPlayer(currentPlayerId);
        loadPlayerNamesIntoRoster();
      }

      $("#save-edit-player").prop("disabled", false);
    });

    xhr.open("POST", "/api/player/update/" + currentPlayerId);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.send(JSON.stringify(data));
  } catch (err) {
    showEditFormError(err.message || "Please fill out all fields.");
  }
}

// openDeleteConfirm opens the delete confirmation modal
function openDeleteConfirm() {
  if (!currentPlayerId) return;

  // Get player name to show in confirmation
  var xhr = new XMLHttpRequest();
  xhr.addEventListener("load", function () {
    var p = {};
    try {
      p = JSON.parse(this.response);
    } catch (e) {
      p = { name: "this player" };
    }

    if (p && p.error) {
      $("#delete-player-name").text("this player");
    } else {
      $("#delete-player-name").text(p.name || "this player");
    }

    $("#delete-confirm-modal").addClass("open").attr("aria-hidden", "false");
  });

  xhr.open("GET", "/api/player/" + currentPlayerId);
  xhr.send();
}

// closeDeleteConfirm hides the delete confirmation modal
function closeDeleteConfirm() {
  $("#delete-confirm-modal").removeClass("open").attr("aria-hidden", "true");
}

// confirmDelete sends a POST request to remove the player
function confirmDelete() {
  if (!currentPlayerId) return;

  var xhr = new XMLHttpRequest();
  xhr.addEventListener("load", function () {
    console.log("confirmDelete response: " + this.response);

    var result = {};
    try {
      result = JSON.parse(this.response);
    } catch (e) {
      result = { error: "Bad JSON from server" };
    }

    if (result && result.error) {
      alert("Error deleting player: " + result.error);
    } else {
      closeDeleteConfirm();
      currentPlayerId = null;
      loadPlayerNamesIntoRoster();
    }
  });

  xhr.open("POST", "/api/player/delete/" + currentPlayerId);
  xhr.send();
}


