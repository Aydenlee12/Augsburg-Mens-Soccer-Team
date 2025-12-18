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
