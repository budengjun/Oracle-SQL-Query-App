const express = require('express');
const appService = require('./appService');

const router = express.Router();

// ----------------------------------------------------------
// API endpoints
// Modify or extend these routes based on your project's needs.
router.get('/check-db-connection', async (req, res) => {
    const isConnect = await appService.testOracleConnection();
    if (isConnect) {
        res.send('connected');
    } else {
        res.send('unable to connect');
    }
});

// drop, recreate, and reseed ALL project tables from setup.sql
router.post("/initiate-all-tables", async (req, res) => {
    const result = await appService.initiateAllTables();
    if (result.success) {
        res.json(result);
    } else {
        res.status(500).json(result);
    }
});

// boss enemy
router.get('/boss-enemy', async (req, res) => {
    const bosses = await appService.fetchBossEnemy();
    res.json({ data: bosses });
});

router.post('/boss-enemy', async (req, res) => {
    const { eid, name, location, enemy_level, stage, skill, difficulty } = req.body;

    const result = await appService.insertBossEnemy(
        eid,
        name,
        location,
        enemy_level,
        stage,
        skill,
        difficulty
    );

    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// non-boss enemy
router.get('/non-boss-enemy', async (req, res) => {
    const bosses = await appService.fetchNonBossEnemy();
    res.json({ data: bosses });
});

router.post('/non-boss-enemy', async (req, res) => {
    const { eid, name, location, enemy_level, enemy_count } = req.body;

    const result = await appService.insertNonBossEnemy(
        eid,
        name,
        location,
        enemy_level,
        enemy_count
    );

    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

//get player
router.get('/player', async (req, res) => {
    const players = await appService.fetchPlayers();
    res.json({ data: players });
});
//insert player
router.post('/player', async (req, res) => {
    const { pid, name, player_level, exp } = req.body;

    const result = await appService.insertPlayer(pid, name, player_level, exp);

    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// update player (supports partial updates)
router.post('/player/update', async (req, res) => {
    const { pid, name, player_level, exp } = req.body;

    const updates = {};
    if (name !== undefined && name !== null) updates.name = name;
    if (player_level !== undefined && player_level !== null) updates.level = player_level;
    if (exp !== undefined && exp !== null) updates.exp = exp;

    const result = await appService.updatePlayer(pid, updates);

    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// delete boss
router.post('/boss-enemy/delete', async (req, res) => {
    const { eid } = req.body;

    const result = await appService.deleteBossEnemy(eid);

    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// delete non-boss
router.post('/non-boss-enemy/delete', async (req, res) => {
    const { eid } = req.body;

    const result = await appService.deleteNonBossEnemy(eid);

    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// delete player
router.post('/player/delete', async (req, res) => {
    const { pid } = req.body;

    const result = await appService.deletePlayer(pid);

    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// fetch all players
router.get('/player', async (req, res) => {
    const players = await appService.fetchPlayers();
    res.json({ data: players });
});

// selection on NPC
router.post('/npc/select', async (req, res) => {
    const { conditions } = req.body;
    const result = await appService.selectNPCs(conditions);
    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// projection on Item
router.post('/item/project', async (req, res) => {
    const { columns } = req.body;
    const result = await appService.projectItems(columns);
    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// projection on Shop
router.post('/shop/project', async (req, res) => {
    const { columns } = req.body;
    const result = await appService.projectShops(columns);
    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// projection on Treasure
router.post('/treasure/project', async (req, res) => {
    const { columns } = req.body;
    const result = await appService.projectTreasures(columns);
    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// JOIN: tasks with details (MainTask/SideQuest), filtered by min difficulty
router.get('/task/join', async (req, res) => {
    const minDifficulty = parseInt(req.query.minDifficulty) || 0;
    const result = await appService.joinTasksWithDetails(minDifficulty);
    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// AGGREGATION GROUP BY: save point stats per date
router.get('/savepoint/stats', async (req, res) => {
    const result = await appService.aggregateSavePointsByDate();
    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// AGGREGATION HAVING: enemy avg level per location, filtered by min avg
router.get('/enemy/having', async (req, res) => {
    const minAvgLevel = parseInt(req.query.minAvgLevel) || 0;
    const result = await appService.aggregateEnemyHaving(minAvgLevel);
    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// NESTED AGGREGATION: stages where avg difficulty > overall avg
router.get('/boss-enemy/nested-agg', async (req, res) => {
    const result = await appService.nestedAggregationBossEnemy();
    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// DIVISION: players who completed ALL tasks
router.get('/player/completed-all-tasks', async (req, res) => {
    const result = await appService.divisionPlayersAllTasks();
    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// fetch all treasures
router.get('/treasure', async (req, res) => {
    const treasures = await appService.fetchTreasures();
    res.json({ data: treasures });
});

// fetch all shops
router.get('/shop', async (req, res) => {
    const shops = await appService.fetchShops();
    res.json({ data: shops });
});

// fetch all save points
router.get('/savepoint', async (req, res) => {
    const savePoints = await appService.fetchSavePoints();
    res.json({ data: savePoints });
});


module.exports = router;