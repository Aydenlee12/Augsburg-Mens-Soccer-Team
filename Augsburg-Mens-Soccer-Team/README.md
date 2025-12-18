# Augsburg Men's Soccer 2023 - Player Roster Application

## Purpose
This is a full-stack web application for viewing and managing the Augsburg Men's Soccer 2023 season player roster. Users can browse player information, view statistics, and add/edit/delete players through an interactive web interface.

## Application Structure

### Frontend Files
- **index.html** - Landing page with welcome message and link to player roster
- **players.html** - Main application page displaying player roster, information, and statistics
- **players.js** - Client-side JavaScript using jQuery and AJAX to interact with the server API
- **style.css** - Stylesheet for the landing page (index.html)
- **players.css** - Stylesheet for the players page with selected item highlighting
- **images/logo-icon.webp** - Augsburg University logo image

### Backend Files
- **server.js** - Express.js server providing API endpoints and serving static files
- **database.sql** - SQL script to create the database and tables with initial player data

### Configuration
- **package.json** - Node.js dependencies (express, mysql2)
- **Port Number**: 5175
- **Database Name**: lee_soccer (starts with last name "Lee")

## Database Structure

The database contains three related tables:

1. **player** - Stores player names and IDs
   - `id` (integer, primary key, auto_increment)
   - `name` (varchar)

2. **information** - Stores player information
   - `pid` (integer, references player.id)
   - `position` (varchar)
   - `class_year` (varchar)
   - `hometown` (varchar)
   - `jersey` (integer)

3. **playerstats** - Stores player statistics
   - `pid` (integer, references player.id)
   - `games` (integer)
   - `goals` (integer)
   - `assists` (integer)
   - `minutes` (integer)

## API Endpoints

### GET /api/players
Fetches all player names from the `player` table (single table query).
- Returns: Array of player objects with `id` and `name`
- Used for: Populating the left-side roster list

### GET /api/player/:id
Fetches one player's complete information and stats using a multi-table JOIN.
- Returns: Player object with name, position, class_year, hometown, jersey, games, goals, assists, minutes
- Uses: JOIN across `player`, `information`, and `playerstats` tables
- Used for: Displaying player details when a player is selected

### POST /api/player
Adds a new player to all three tables (player, information, playerstats).
- Body: JSON with name, position, class_year, hometown, jersey, games, goals, assists, minutes
- Used for: Adding new players through the "Add Player" modal

### POST /api/player/update/:id
Updates an existing player's information and stats in all three tables.
- Body: JSON with name, position, class_year, hometown, jersey, games, goals, assists, minutes
- Used for: Editing players through the "Edit Player" modal

### POST /api/player/delete/:id
Deletes a player from all three tables.
- Used for: Removing players through the "Delete Player" button

## Setup Instructions

1. **Install Dependencies**
   ```
   npm install
   ```

2. **Create Database**
   ```
   mysql -u leeaa6 -p < database.sql
   ```

3. **Configure Database Connection**
   Edit `server.js` and update the `DB_CONFIG` object with your MySQL credentials:
   ```javascript
   var DB_CONFIG = {
     host: "localhost",
     user: "leeaa6",
     password: "YOUR_PASSWORD",
     database: "lee_soccer"
   };
   ```

4. **Start Server**
   ```
   node server.js
   ```

5. **Access Application**
   - Landing page: `http://augwebapps.com:5175/`
   - Players page: `http://augwebapps.com:5175/players.html`

## Features

- **View Players**: Click any player name in the left roster to see their information and statistics
- **Add Players**: Click "Add Player" button to add new players with all information and stats
- **Edit Players**: Click "Edit" button to modify existing player data
- **Delete Players**: Click "Delete" button to remove players (with confirmation)
- **Selected Item Highlighting**: Selected players are highlighted with a gold border in the roster list
- **Responsive Design**: Clean, modern layout with Augsburg University colors (maroon, gold accents)

