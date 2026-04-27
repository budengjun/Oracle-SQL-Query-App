-- Drop tables in reverse dependency order (children before parents)
DROP TABLE PlayerCompletesTask;
DROP TABLE BossEnemy;
DROP TABLE NonBossEnemy;
DROP TABLE NPC;
DROP TABLE MainTask;
DROP TABLE SideQuest;
DROP TABLE SavePoint;
DROP TABLE Item;
DROP TABLE Shop;
DROP TABLE Treasure;
DROP TABLE Task;
DROP TABLE Enemy;
DROP TABLE Player;

CREATE TABLE Player
( pid            INTEGER,
  name           VARCHAR2(20) NOT NULL UNIQUE,
  player_level   INTEGER NOT NULL,
  exp            FLOAT NOT NULL,
  PRIMARY KEY (pid)
);

CREATE TABLE Enemy
( eid            INTEGER,
  name           VARCHAR2(20) NOT NULL,
  location       VARCHAR2(20) NOT NULL,
  enemy_level    INTEGER NOT NULL,
  PRIMARY KEY (eid)
);

CREATE TABLE BossEnemy
( eid            INTEGER,
  stage          INTEGER,
  skill          VARCHAR2(20),
  difficulty     INTEGER,
  PRIMARY KEY (eid),
  FOREIGN KEY (eid) REFERENCES Enemy(eid)
);

CREATE TABLE NonBossEnemy
( eid            INTEGER,
  enemy_count    INTEGER,
  PRIMARY KEY (eid),
  FOREIGN KEY (eid) REFERENCES Enemy(eid)
);

CREATE TABLE NPC
( name               VARCHAR2(20),
  location           VARCHAR2(20) NOT NULL,
  favorability       INTEGER,
  dialogue_context   VARCHAR2(100),
  PRIMARY KEY (name)
);

CREATE TABLE Task
( tid                  INTEGER,
  context_summary      VARCHAR2(100),
  difficulty           INTEGER NOT NULL,
  prerequisite_level   INTEGER,
  PRIMARY KEY (tid)
);

CREATE TABLE MainTask
( tid               INTEGER,
  story_dialogue    VARCHAR2(100),
  PRIMARY KEY (tid),
  FOREIGN KEY (tid) REFERENCES Task(tid)
);

CREATE TABLE SideQuest
( tid          INTEGER,
  time_limit   INTEGER,
  PRIMARY KEY (tid),
  FOREIGN KEY (tid) REFERENCES Task(tid)
);

CREATE TABLE Treasure
( location       VARCHAR2(20),
  rarity         INTEGER,
  refresh_time   INTEGER,
  required_key   VARCHAR2(20),
  PRIMARY KEY (location)
);

CREATE TABLE Shop
( sid         INTEGER,
  location    VARCHAR2(20),
  shop_name   VARCHAR2(20) NOT NULL,
  storage     INTEGER,
  PRIMARY KEY (sid)
);

CREATE TABLE Item
( name        VARCHAR2(20),
  item_count  INTEGER,
  item_type   VARCHAR2(20),
  usage       VARCHAR2(20),
  PRIMARY KEY (name)
);

CREATE TABLE SavePoint
( save_id            INTEGER,
  location           VARCHAR2(20),
  number_of_saves    INTEGER,
  save_date          DATE,
  PRIMARY KEY (save_id)
);

CREATE TABLE PlayerCompletesTask
( pid INTEGER,
  tid INTEGER,
  PRIMARY KEY (pid, tid),
  FOREIGN KEY (pid) REFERENCES Player (pid),
  FOREIGN KEY (tid) REFERENCES Task (tid)
);

INSERT INTO Player (pid, name, player_level, exp) VALUES (1, 'PlayerA', 1, 100);
INSERT INTO Player (pid, name, player_level, exp) VALUES (2, 'PlayerB', 20, 200);
INSERT INTO Player (pid, name, player_level, exp) VALUES (3, 'PlayerC', 30, 300);
INSERT INTO Player (pid, name, player_level, exp) VALUES (4, 'PlayerD', 40, 400);
INSERT INTO Player (pid, name, player_level, exp) VALUES (5, 'PlayerE', 100, 1000);

INSERT INTO Enemy (eid, name, location, enemy_level) VALUES (1, 'EnemyA', 'LocationA', 100);
INSERT INTO Enemy (eid, name, location, enemy_level) VALUES (2, 'EnemyB', 'LocationB', 100);
INSERT INTO Enemy (eid, name, location, enemy_level) VALUES (3, 'EnemyC', 'LocationC', 100);
INSERT INTO Enemy (eid, name, location, enemy_level) VALUES (4, 'EnemyD', 'LocationD', 100);
INSERT INTO Enemy (eid, name, location, enemy_level) VALUES (5, 'EnemyE', 'LocationE', 100);
INSERT INTO Enemy (eid, name, location, enemy_level) VALUES (6, 'EnemyF', 'LocationF', 10);
INSERT INTO Enemy (eid, name, location, enemy_level) VALUES (7, 'EnemyG', 'LocationG', 20);
INSERT INTO Enemy (eid, name, location, enemy_level) VALUES (8, 'EnemyH', 'LocationH', 30);
INSERT INTO Enemy (eid, name, location, enemy_level) VALUES (9, 'EnemyI', 'LocationI', 40);
INSERT INTO Enemy (eid, name, location, enemy_level) VALUES (10, 'EnemyJ', 'LocationJ', 40);

INSERT INTO BossEnemy (eid, stage, skill, difficulty) VALUES (1, 1, 'SkillA', 5);
INSERT INTO BossEnemy (eid, stage, skill, difficulty) VALUES (2, 1, 'SkillA', 4);
INSERT INTO BossEnemy (eid, stage, skill, difficulty) VALUES (3, 1, 'SkillA', 3);
INSERT INTO BossEnemy (eid, stage, skill, difficulty) VALUES (4, 2, 'SkillB', 2);
INSERT INTO BossEnemy (eid, stage, skill, difficulty) VALUES (5, 3, 'SkillB', 1);

INSERT INTO NonBossEnemy (eid, enemy_count) VALUES (6, 60);
INSERT INTO NonBossEnemy (eid, enemy_count) VALUES (7, 70);
INSERT INTO NonBossEnemy (eid, enemy_count) VALUES (8, 80);
INSERT INTO NonBossEnemy (eid, enemy_count) VALUES (9, 90);
INSERT INTO NonBossEnemy (eid, enemy_count) VALUES (10, 100);

INSERT INTO NPC (name,location,favorability,dialogue_context) VALUES ('NPCA', 'LocationA', '0','what is the dog doing');
INSERT INTO NPC (name,location,favorability,dialogue_context) VALUES ('NPCB', 'LocationB', '10','Hakimi');
INSERT INTO NPC (name,location,favorability,dialogue_context) VALUES ('NPCC', 'LocationC', '30','There are only 10 types of people in the world:
those who understand binary and those who don not.');
INSERT INTO NPC (name,location,favorability,dialogue_context) VALUES ('NPCD', 'LocationD', '70','If anything goes wrong… it is not a bug, it is a feature.');
INSERT INTO NPC (name,location,favorability,dialogue_context) VALUES ('NPCE', 'LocationE', '100','Bageya Road');
INSERT INTO NPC (name,location,favorability,dialogue_context) VALUES ('NPCF', 'LocationE', '30','Bageya Road');

INSERT INTO Task (tid, context_summary, difficulty, prerequisite_level) VALUES (1, 'context_summaryA', 10, 9);
INSERT INTO Task (tid, context_summary, difficulty, prerequisite_level) VALUES (2, 'context_summaryB', 20, 19);
INSERT INTO Task (tid, context_summary, difficulty, prerequisite_level) VALUES (3, 'context_summaryC', 30, 29);
INSERT INTO Task (tid, context_summary, difficulty, prerequisite_level) VALUES (4, 'context_summaryD', 40, 39);
INSERT INTO Task (tid, context_summary, difficulty, prerequisite_level) VALUES (5, 'context_summaryE', 50, 49);

INSERT INTO MainTask (tid, story_dialogue) VALUES (1, 'story_dialogueA');
INSERT INTO MainTask (tid, story_dialogue) VALUES (2, 'story_dialogueB');
INSERT INTO MainTask (tid, story_dialogue) VALUES (3, 'story_dialogueC');

INSERT INTO SideQuest (tid, time_limit) VALUES (4, 60);
INSERT INTO SideQuest (tid, time_limit) VALUES (5, 120);

INSERT INTO Treasure (location, rarity, refresh_time, required_key) VALUES ('LocationA', 2, 60, 'RequiredKeyA');
INSERT INTO Treasure (location, rarity, refresh_time, required_key) VALUES ('LocationB', 1, 30, 'RequiredKeyB');
INSERT INTO Treasure (location, rarity, refresh_time, required_key) VALUES ('LocationC', 3, 80, 'RequiredKeyC');
INSERT INTO Treasure (location, rarity, refresh_time, required_key) VALUES ('LocationD', 5, 120, 'RequiredKeyD');
INSERT INTO Treasure (location, rarity, refresh_time, required_key) VALUES ('LocationE', 4, 100, 'RequiredKeyE');

INSERT INTO Shop (sid, location, shop_name, storage) VALUES (1, 'LocationA', 'ShopA', 100);
INSERT INTO Shop (sid, location, shop_name, storage) VALUES (2, 'LocationB', 'ShopB', 275);
INSERT INTO Shop (sid, location, shop_name, storage) VALUES (3, 'LocationC', 'ShopC', 250);
INSERT INTO Shop (sid, location, shop_name, storage) VALUES (4, 'LocationD', 'ShopD', 200);
INSERT INTO Shop (sid, location, shop_name, storage) VALUES (5, 'LocationE', 'ShopE', 300);

INSERT INTO Item (name, item_count, item_type, usage) VALUES ('ItemA', 2, 'TypeA', 'UsageA');
INSERT INTO Item (name, item_count, item_type, usage) VALUES ('ItemB', 5, 'TypeB', 'UsageB');
INSERT INTO Item (name, item_count, item_type, usage) VALUES ('ItemC', 10, 'TypeC', 'UsageC');
INSERT INTO Item (name, item_count, item_type, usage) VALUES ('ItemD', 15, 'TypeD', 'UsageD');
INSERT INTO Item (name, item_count, item_type, usage) VALUES ('ItemE', 20, 'TypeE', 'UsageE');

INSERT INTO SavePoint (save_id, location, number_of_saves, save_date)
VALUES (1, 'SavePointA', 2, DATE '2025-03-05');

INSERT INTO SavePoint (save_id, location, number_of_saves, save_date)
VALUES (2, 'SavePointB', 5, DATE '2025-03-02');

INSERT INTO SavePoint (save_id, location, number_of_saves, save_date)
VALUES (3, 'SavePointC', 7, DATE '2025-03-04');

INSERT INTO SavePoint (save_id, location, number_of_saves, save_date)
VALUES (4, 'SavePointD', 9, DATE '2025-03-03');

INSERT INTO SavePoint (save_id, location, number_of_saves, save_date)
VALUES (5, 'SavePointE', 10, DATE '2025-03-05');

-- Player Task Completions
INSERT INTO PlayerCompletesTask (pid, tid) VALUES (1, 1);
INSERT INTO PlayerCompletesTask (pid, tid) VALUES (1, 2);
INSERT INTO PlayerCompletesTask (pid, tid) VALUES (1, 3);
INSERT INTO PlayerCompletesTask (pid, tid) VALUES (1, 4);
INSERT INTO PlayerCompletesTask (pid, tid) VALUES (1, 5);
INSERT INTO PlayerCompletesTask (pid, tid) VALUES (2, 1);
INSERT INTO PlayerCompletesTask (pid, tid) VALUES (3, 1);
INSERT INTO PlayerCompletesTask (pid, tid) VALUES (5, 5);

COMMIT;