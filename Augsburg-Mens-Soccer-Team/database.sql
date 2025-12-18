-- database.sql
-- Augsburg Men's Soccer 2023 example database (Players + Stats)
-- Format modeled after lecture example (foodsThreeTables.sql)

-- Create and select the database
create database if not exists lee_soccer;
use lee_soccer;

-- A table of player names (roster)
create table player (
   id integer not null auto_increment,
   name varchar(60),
   primary key( id )
);

-- A table of player information (one row per player)
create table information (
   pid integer,
   position varchar(30),
   class_year varchar(20),
   hometown varchar(60),
   jersey integer
);

-- A table of player stats (one row per player)
create table playerstats (
   pid integer,
   games integer,
   goals integer,
   assists integer,
   minutes integer
);

-- Inserting data into the player table with a single insert statement
insert into player (name) values
("Luke Omodt"),
("Oscar Herrera"),
("Jorge Radilla Elizalde"),
("Christian Riera"),
("Spencer Enright"),
("Drew Collins *Captain*"),
("Tomas Menna"),
("Mizael Harris"),
("Jonothan Ongeri-Kamara"),
("Kebba Janneh"),
("Mitchel Munzing"),
("Eric Riera"),
("Ayden Lee"),
("Remus Repcak"),
("Helio De La Torre"),
("Zachariah Sherian"),
("Ceazar Daniell"),
("Michey Daniel"),
("Samson Gyasi"),
("Kevin Iragaba"),
("Peter Munkittrick"),
("Jakon Mohrlok"),
("Yonis Muse"),
("Cristo Serrano Rosas"),
("Jeffery Richter"),
("Owen Salzwedel"),
("Chakong Vang"),
("Mohamed Fatty"),
("Kaeron Ibraheem"),
("Andrew Ziebarth");

-- Inserting data into the information table
insert into information values (1, "Goalkeeper", "Junior", "St. Anthony Village, Minn.", 0);
insert into information values (2, "Goalkeeper", "Senior", "Madison, Wis.", 1);
insert into information values (3, "Defender", "Senior", "Roseville, Minn.", 2);
insert into information values (4, "Midfielder", "Sophomore", "Fridley, Minn.", 3);
insert into information values (5, "Midfielder", "Senior", "St. Louis Park, Minn.", 4);
insert into information values (6, "Defender", "Senior", "Champlin, Minn.", 5);
insert into information values (7, "Forward", "Junior", "Coon Rapids, Minn.", 6);
insert into information values (8, "Forward", "Sophomore", "Happy Valley, Ore.", 7);
insert into information values (9, "Defender", "Senior", "Richfield, Minn.", 8);
insert into information values (10, "Forward", "Junior", "Maple Grove, Minn.", 9);
insert into information values (11, "Forward", "Sophomore", "Portland, Ore.", 10);
insert into information values (12, "Defender", "First Year", "Fridley, Minn.", 11);
insert into information values (13, "Defender", "Sophomore", "St. Paul, Minn.", 12);
insert into information values (14, "Forward", "First Year", "Tualatin, Ore.", 13);
insert into information values (15, "Forward", "Senior", "Oakdale, Minn.", 14);
insert into information values (16, "Defender", "First Year", "Blaine, Minn.", 15);
insert into information values (17, "Defender", "Sophomore", "Portland, Ore.", 16);
insert into information values (18, "Midfielder", "First Year", "Woodbury, Minn.", 17);
insert into information values (19, "Defender", "First Year", "Bloomington, Minn.", 18);
insert into information values (20, "Defender", "Junior", "St. Paul, Minn.", 19);
insert into information values (21, "Defender", "Senior", "Westfield, N.J.", 20);
insert into information values (22, "Defender", "Junior", "Stuttgart, Germany", 21);
insert into information values (23, "Midfielder", "Sophomore", "Rochester, Minn.", 22);
insert into information values (24, "Midfielder", "Senior", "Columbia Heights, Minn.", 23);
insert into information values (25, "Midfielder", "Sophomore", "Portland, Ore.", 24);
insert into information values (26, "Midfielder", "First Year", "St. Anthony Village, Minn.", 25);
insert into information values (27, "Midfielder", "First Year", "St. Paul, Minn.", 26);
insert into information values (28, "Midfielder", "First Year", "Coon Rapids, Minn.", 27);
insert into information values (29, "Midfielder", "Sophomore", "Champlin, Minn.", 28);
insert into information values (30, "Goalkeeper", "First Year", "Willmar, Minn.", 30);



-- Inserting data the old way, with an insert statement for each row.
insert into playerstats values (1, 1, 0, 0, 90);
insert into playerstats values (2, 16, 0, 0, 1439);
insert into playerstats values (3, 10, 0, 1, 469);
insert into playerstats values (4, 13, 1, 1, 325);
insert into playerstats values (5, 16, 0, 2, 1111);
insert into playerstats values (6, 16, 0, 2, 1252);
insert into playerstats values (7, 16, 1, 1, 465);
insert into playerstats values (8, 17, 6, 13, 1236);
insert into playerstats values (9, 17, 1, 2, 1176);
insert into playerstats values (10, 17, 15, 5, 1064);
insert into playerstats values (11, 16, 7, 8, 964);
insert into playerstats values (12, 17, 1, 1, 567);
insert into playerstats values (13, 16, 0, 1, 602);
insert into playerstats values (14, 18, 4, 4, 591);
insert into playerstats values (15, 12, 1, 3, 263);
insert into playerstats values (16, 7, 0, 0, 419);
insert into playerstats values (17, 16, 1, 6, 1251);
insert into playerstats values (18, 4, 1, 0, 110);
insert into playerstats values (19, 3, 0, 0, 106);
insert into playerstats values (20, 7, 1, 0, 143);
insert into playerstats values (21, 5, 0, 1, 167);
insert into playerstats values (22, 17, 2, 0, 1380);
insert into playerstats values (23, 7, 2, 0, 162);
insert into playerstats values (24, 2, 0, 0, 12);
insert into playerstats values (25, 18, 4, 2, 1077);
insert into playerstats values (26, 17, 4, 4, 715);
insert into playerstats values (27, 3, 0, 0, 71);
insert into playerstats values (28, 1, 0, 0, 54);
insert into playerstats values (29, 2, 0, 0, 83);
insert into playerstats values (30, 2, 0, 0, 91);

