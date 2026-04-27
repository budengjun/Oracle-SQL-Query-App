const oracledb = require('oracledb');
const loadEnvFile = require('./utils/envUtil');

const envVariables = loadEnvFile('./.env');

// Database configuration setup. Ensure your .env file has the required database credentials.
const dbConfig = {
    user: envVariables.ORACLE_USER,
    password: envVariables.ORACLE_PASS,
    connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
    poolMin: 1,
    poolMax: 3,
    poolIncrement: 1,
    poolTimeout: 60
};

// initialize connection pool
async function initializeConnectionPool() {
    try {
        await oracledb.createPool(dbConfig);
        console.log('Connection pool started');
    } catch (err) {
        console.error('Initialization error: ' + err.message);
    }
}

async function closePoolAndExit() {
    console.log('\nTerminating');
    try {
        await oracledb.getPool().close(10); // 10 seconds grace period for connections to finish
        console.log('Pool closed');
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

initializeConnectionPool();

process
    .once('SIGTERM', closePoolAndExit)
    .once('SIGINT', closePoolAndExit);


// ----------------------------------------------------------
// Wrapper to manage OracleDB actions, simplifying connection handling.
async function withOracleDB(action) {
    let connection;
    try {
        connection = await oracledb.getConnection(); // Gets a connection from the default pool 
        return await action(connection);
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error(err);
            }
        }
    }
}


// ----------------------------------------------------------
// Core functions for database operations
// Modify these functions, especially the SQL queries, based on your project's requirements and design.
async function testOracleConnection() {
    return await withOracleDB(async (connection) => {
        return true;
    }).catch(() => {
        return false;
    });
}


//show player
async function fetchPlayers() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT pid, name, player_level, exp FROM Player ORDER BY pid`
        );
        return result.rows;
    }).catch((err) => {
        console.error(err);
        return [];
    });
}

//show boss
async function fetchBossEnemy() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT e.eid,
                    e.name,
                    e.location,
                    e.enemy_level,
                    b.stage,
                    b.skill,
                    b.difficulty
             FROM Enemy e
             JOIN BossEnemy b ON e.eid = b.eid
             ORDER BY e.eid`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows;
    }).catch((err) => {
        console.error(err);
        return [];
    });
}
//show non-boss
async function fetchNonBossEnemy() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT e.eid,
                    e.name,
                    e.location,
                    e.enemy_level,
                    b.enemy_count
             FROM Enemy e
             JOIN NonBossEnemy b ON e.eid = b.eid
             ORDER BY e.eid`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows;
    }).catch((err) => {
        console.error(err);
        return [];
    });
}



// Drop all tables, recreate them, and reseed with data from setup.sql
async function initiateAllTables() {
    return await withOracleDB(async (connection) => {
        try {
            const fs = require('fs');
            const path = require('path');
            const sqlFile = fs.readFileSync(
                path.join(__dirname, 'setup.sql'),
                'utf8'
            );

            // Split on semicolons, trim, and filter empty statements
            const statements = sqlFile
                .split(';')
                .map(s => s.trim())
                .filter(s => s.length > 0);

            for (const stmt of statements) {
                try {
                    console.log("EXECUTING:", stmt.substring(0, 50));
                    await connection.execute(stmt);
                } catch (err) {
                    // Ignore DROP errors (table might not exist)
                    if (stmt.toUpperCase().includes('DROP TABLE')) {
                        console.log(`Drop skipped (may not exist): ${stmt.substring(0, 40)}...`);
                    } else {
                        throw err;
                    }
                }
            }

            await connection.commit();
            return { success: true, message: 'All tables dropped, recreated, and seeded successfully' };
        } catch (err) {
            await connection.rollback();
            console.error(err);
            return { success: false, message: err.message };
        }
    });
}

// demo

//insert player
async function insertPlayer(pid, name, player_level, exp) {
    return await withOracleDB(async (connection) => {
        try {
            // check pid exist or not
            const checkPid = await connection.execute(
                `SELECT pid FROM Player WHERE pid = :pid`,
                { pid }
            );

            if (checkPid.rows.length > 0) {
                return {
                    success: false,
                    message: "This player ID already exists"
                };
            }

            //check name
            const checkName = await connection.execute(
                `SELECT pid FROM Player WHERE name = :name`,
                { name }
            );

            if (checkName.rows.length > 0) {
                return {
                    success: false,
                    message: "This name already exists"
                };
            }

            await connection.execute(
                `INSERT INTO Player (pid, name, player_level, exp)
                 VALUES (:pid, :name, :player_level, :exp)`,
                { pid, name, player_level, exp },
                { autoCommit: true }
            );

            return {
                success: true,
                message: "Player inserted successfully"
            };

        } catch (err) {
            console.error(err);
            return {
                success: false,
                message: err.message
            };
        }
    });
}
//insert boss
async function insertBossEnemy(eid, name, location, enemy_level, stage, skill, difficulty) {
    return await withOracleDB(async (connection) => {
        try {
            // Enemy
            await connection.execute(
                `INSERT INTO Enemy (eid, name, location, enemy_level)
                 VALUES (:eid, :name, :location, :enemy_level)`,
                { eid, name, location, enemy_level }
            );

            // BossEnemy
            await connection.execute(
                `INSERT INTO BossEnemy (eid, stage, skill, difficulty)
                 VALUES (:eid, :stage, :skill, :difficulty)`,
                { eid, stage, skill, difficulty }
            );

            await connection.commit();

            return {
                success: true,
                message: 'Boss enemy inserted successfully'
            };
        } catch (err) {
            await connection.rollback();
            console.error(err);
           
            if(err.errorNum==1){
                return {
                    success: false,
                    message: 'This Boss already exists'

                }
            }

            return {
                success: false,
                message: err.message
            };
        }
    });
}
//non-boss
async function insertNonBossEnemy(eid, name, location, enemy_level, enemy_count) {
    return await withOracleDB(async (connection) => {
        try {
            // Enemy
            await connection.execute(
                `INSERT INTO Enemy (eid, name, location, enemy_level)
                 VALUES (:eid, :name, :location, :enemy_level)`,
                { eid, name, location, enemy_level }
            );

            // NonBossEnemy
            await connection.execute(
                `INSERT INTO NonBossEnemy (eid, enemy_count)
                 VALUES (:eid, :enemy_count)`,
                { eid, enemy_count}
            );

            await connection.commit();

            return {
                success: true,
                message: 'Non-Boss enemy inserted successfully'
            };
        } catch (err) {
            await connection.rollback();
            console.error(err);
           if(err.errorNum==1){
                return {
                    success: false,
                    message: 'This enemy already exists'

                }
            }

            return {
                success: false,
                message: err.message
            };
        }
    });
}


// update player — supports partial updates (any subset of non-PK attributes)
async function updatePlayer(pid, updates) {
    return await withOracleDB(async (connection) => {
        try {
            const allowedFields = {
                name: 'name',
                player_level: 'player_level',
                exp: 'exp'
            };

            const setClauses = [];
            const binds = { pid };

            for (const [key, column] of Object.entries(allowedFields)) {
                if (updates[key] !== undefined && updates[key] !== null) {
                    setClauses.push(`${column} = :${key}`);
                    binds[key] = updates[key];
                }
            }

            if (setClauses.length === 0) {
                return {
                    success: false,
                    message: "No fields provided to update"
                };
            }

            // check name uniqueness only if name is being updated
            if (updates.name !== undefined && updates.name !== null) {
                const check = await connection.execute(
                    `SELECT pid FROM Player WHERE name = :name AND pid != :pid`,
                    { name: updates.name, pid }
                );
                if (check.rows.length > 0) {
                    return {
                        success: false,
                        message: "This name already exists"
                    };
                }
            }

            const sql = `UPDATE Player SET ${setClauses.join(', ')} WHERE pid = :pid`;
            const result = await connection.execute(sql, binds, { autoCommit: true });

            return {
                success: result.rowsAffected > 0,
                message: result.rowsAffected > 0
                    ? "Player updated successfully"
                    : "Player not found"
            };

        } catch (err) {
            console.error(err);
            return {
                success: false,
                message: err.message
            };
        }
    });
}
//delete boss enemy (ON DELETE CASCADE removes BossEnemy row automatically)
async function deleteBossEnemy(eid) {
    return await withOracleDB(async (connection) => {
        try {
            // Verify this eid belongs to BossEnemy
            const check = await connection.execute(
                `SELECT eid FROM BossEnemy WHERE eid = :eid`,
                { eid }
            );
            if (check.rows.length === 0) {
                return {
                    success: false,
                    message: "No boss enemy found with this ID"
                };
            }

            // Deleting from Enemy cascades to BossEnemy
            await connection.execute(
                `DELETE FROM BossEnemy WHERE eid = :eid`,
                { eid }
            );

            const result = await connection.execute(
                `DELETE FROM Enemy WHERE eid = :eid`,
                { eid }
            );

            await connection.commit();

            return {
                success: result.rowsAffected > 0,
                message: "Boss enemy deleted successfully (cascade)"
            };
        } catch (err) {
            await connection.rollback();
            console.error(err);

            return {
                success: false,
                message: err.message
            };
        }
    });
}
//delete non-boss enemy (ON DELETE CASCADE removes NonBossEnemy row automatically)
async function deleteNonBossEnemy(eid) {
    return await withOracleDB(async (connection) => {
        try {
            // Verify this eid belongs to NonBossEnemy
            const check = await connection.execute(
                `SELECT eid FROM NonBossEnemy WHERE eid = :eid`,
                { eid }
            );
            if (check.rows.length === 0) {
                return {
                    success: false,
                    message: "No non-boss enemy found with this ID"
                };
            }

            // Deleting from Enemy cascades to NonBossEnemy
           await connection.execute(
                `DELETE FROM NonBossEnemy WHERE eid = :eid`,
                { eid }
            );

            const result = await connection.execute(
                `DELETE FROM Enemy WHERE eid = :eid`,
                { eid }
            );

            await connection.commit();

            await connection.commit();

            return {
                success: result.rowsAffected > 0,
                message: "NonBoss enemy deleted successfully (cascade)"
            };
        } catch (err) {
            await connection.rollback();
            console.error(err);

            return {
                success: false,
                message: err.message
            };
        }
    });
}
// delete player (ON DELETE CASCADE removes PlayerCompletesTask rows automatically)
async function deletePlayer(pid) {
    return await withOracleDB(async (connection) => {
        try {
            // Manually delete child records first
            await connection.execute(
                `DELETE FROM PlayerCompletesTask WHERE pid = :pid`,
                { pid }
            );

            // 再刪 Player
            const result = await connection.execute(
                `DELETE FROM Player WHERE pid = :pid`,
                { pid }
            );

            await connection.commit();

            return {
                success: result.rowsAffected > 0,
                message: result.rowsAffected > 0
                    ? "Player deleted successfully"
                    : "Player not found"
            };
        } catch (err) {
            await connection.rollback();
            console.error(err);

            return {
                success: false,
                message: err.message
            };
        }
    });
}

// SELECTION: select NPC with selected value
async function selectNPCs(conditions = []) {
    return await withOracleDB(async (connection) => {
        try {
            let sql = `SELECT * FROM NPC`;
            const binds = {};
            const whereParts = [];

            const allowedFields = ['name', 'location', 'favorability', 'dialogue_context'];
            const allowedOperators = ['=', '!=', '<>', '<', '<=', '>', '>=', 'LIKE'];

            if (Array.isArray(conditions) && conditions.length > 0) {
                conditions.forEach((condition, index) => {
                    const { field, operator, value } = condition;
                    const connector = index === 0 ? '' : (condition.connector || 'AND').toUpperCase();
                    const normalizedOperator = String(operator).toUpperCase();

                    if (!allowedFields.includes(field)) {
                        throw new Error(`Invalid field for NPC selection: ${field}`);
                    }

                    if (!allowedOperators.includes(normalizedOperator)) {
                        throw new Error(`Invalid operator for NPC selection: ${operator}`);
                    }

                    if (index > 0 && connector !== 'AND' && connector !== 'OR') {
                        throw new Error(`Invalid connector for NPC selection: ${connector}`);
                    }

                    const bindName = `npcValue${index}`;
                    const clause =
                        `${index === 0 ? '' : connector + ' '}${field} ${normalizedOperator} :${bindName}`;

                    whereParts.push(clause);
                    binds[bindName] = value;
                });

                sql += ` WHERE ${whereParts.join(' ')}`;
            }

            const result = await connection.execute(sql, binds, {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            });

            return {
                success: true,
                data: result.rows
            };
        } catch (err) {
            console.error(err);
            return {
                success: false,
                message: err.message,
                data: []
            };
        }
    });
}

// PROJECTION: project item with 1 or more attirbution
async function projectItems(columns = []) {
    return await withOracleDB(async (connection) => {
        try {
            const allowedColumns = ['name', 'item_count', 'item_type', 'usage'];

            if (!Array.isArray(columns) || columns.length === 0) {
                return {
                    success: false,
                    message: 'Please choose at least one Item attribute',
                    data: []
                };
            }

            const normalizedColumns = columns.map((column) => String(column).trim());

            for (const column of normalizedColumns) {
                if (!allowedColumns.includes(column)) {
                    throw new Error(`Invalid column for Item projection: ${column}`);
                }
            }

            const orderedColumns = [...new Set(normalizedColumns)];
            const sql = `SELECT ${orderedColumns.join(', ')} FROM Item`;

            const result = await connection.execute(sql, [], {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            });

            return {
                success: true,
                columns: orderedColumns,
                data: result.rows
            };
        } catch (err) {
            console.error(err);
            return {
                success: false,
                message: err.message,
                data: []
            };
        }
    });
}

// PROJECTION: project shop with 1 or more attirbution
async function projectShops(columns = []) {
    return await withOracleDB(async (connection) => {
        try {
            const allowedColumns = ['sid', 'location', 'shop_name', 'storage'];

            if (!Array.isArray(columns) || columns.length === 0) {
                return {
                    success: false,
                    message: 'Please choose at least one Shop attribute',
                    data: []
                };
            }

            const normalizedColumns = columns.map((column) => String(column).trim());

            for (const column of normalizedColumns) {
                if (!allowedColumns.includes(column)) {
                    throw new Error(`Invalid column for Shop projection: ${column}`);
                }
            }

            const orderedColumns = [...new Set(normalizedColumns)];
            const sql = `SELECT ${orderedColumns.join(', ')} FROM Shop`;

            const result = await connection.execute(sql, [], {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            });

            return {
                success: true,
                columns: orderedColumns,
                data: result.rows
            };
        } catch (err) {
            console.error(err);
            return {
                success: false,
                message: err.message,
                data: []
            };
        }
    });
}


// PROJECTION: project treasure with 1 or more attribution
async function projectTreasures(columns = []) {
    return await withOracleDB(async (connection) => {
        try {
            const allowedColumns = ['location', 'rarity', 'refresh_time', 'required_key'];

            if (!Array.isArray(columns) || columns.length === 0) {
                return {
                    success: false,
                    message: 'Please choose at least one Treasure attribute',
                    data: []
                };
            }

            const normalizedColumns = columns.map((column) => String(column).trim());

            for (const column of normalizedColumns) {
                if (!allowedColumns.includes(column)) {
                    throw new Error(`Invalid column for Treasure projection: ${column}`);
                }
            }

            const orderedColumns = [...new Set(normalizedColumns)];
            const sql = `SELECT ${orderedColumns.join(', ')} FROM Treasure`;

            const result = await connection.execute(sql, [], {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            });

            return {
                success: true,
                columns: orderedColumns,
                data: result.rows
            };
        } catch (err) {
            console.error(err);
            return {
                success: false,
                message: err.message,
                data: []
            };
        }
    });
}

// JOIN: Task joined with MainTask/SideQuest, filtered by min difficulty
async function joinTasksWithDetails(minDifficulty) {
    return await withOracleDB(async (connection) => {
        try {
            const result = await connection.execute(
                `SELECT t.tid,
                        t.context_summary,
                        t.difficulty,
                        t.prerequisite_level,
                        mt.story_dialogue,
                        sq.time_limit,
                        CASE
                            WHEN mt.tid IS NOT NULL THEN 'MainTask'
                            WHEN sq.tid IS NOT NULL THEN 'SideQuest'
                            ELSE 'Unknown'
                        END AS task_type
                 FROM Task t
                 LEFT JOIN MainTask mt ON t.tid = mt.tid
                 LEFT JOIN SideQuest sq ON t.tid = sq.tid
                 WHERE t.difficulty >= :minDifficulty
                 ORDER BY t.tid`,
                { minDifficulty },
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            );

            return {
                success: true,
                data: result.rows
            };
        } catch (err) {
            console.error(err);
            return {
                success: false,
                message: err.message,
                data: []
            };
        }
    });
}

// AGGREGATION WITH GROUP BY: count and avg saves per save_date
async function aggregateSavePointsByDate() {
    return await withOracleDB(async (connection) => {
        try {
            const result = await connection.execute(
                `SELECT save_date,
                        COUNT(*) AS save_count,
                        ROUND(AVG(number_of_saves), 2) AS avg_saves
                 FROM SavePoint
                 GROUP BY save_date
                 ORDER BY save_date`,
                [],
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            );

            return {
                success: true,
                data: result.rows
            };
        } catch (err) {
            console.error(err);
            return {
                success: false,
                message: err.message,
                data: []
            };
        }
    });
}

// AGGREGATION WITH HAVING: avg enemy level per location, filtered by min average
async function aggregateEnemyHaving(minAvgLevel) {
    return await withOracleDB(async (connection) => {
        try {
            const result = await connection.execute(
                `SELECT e.location,
                        COUNT(*) AS enemy_count,
                        ROUND(AVG(e.enemy_level), 2) AS avg_level
                 FROM Enemy e
                 GROUP BY e.location
                 HAVING AVG(e.enemy_level) >= :minAvgLevel
                 ORDER BY avg_level DESC`,
                { minAvgLevel },
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            );

            return {
                success: true,
                data: result.rows
            };
        } catch (err) {
            console.error(err);
            return {
                success: false,
                message: err.message,
                data: []
            };
        }
    });
}

// NESTED AGGREGATION: stages where avg difficulty > overall avg difficulty
async function nestedAggregationBossEnemy() {
    return await withOracleDB(async (connection) => {
        try {
            const result = await connection.execute(
                `SELECT b.stage,
                        ROUND(AVG(b.difficulty), 2) AS avg_difficulty
                 FROM BossEnemy b
                 GROUP BY b.stage
                 HAVING AVG(b.difficulty) > (
                     SELECT AVG(difficulty) FROM BossEnemy
                 )
                 ORDER BY avg_difficulty DESC`,
                [],
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            );

            return {
                success: true,
                data: result.rows
            };
        } catch (err) {
            console.error(err);
            return {
                success: false,
                message: err.message,
                data: []
            };
        }
    });
}

// DIVISION: find players who have completed ALL tasks
async function divisionPlayersAllTasks() {
    return await withOracleDB(async (connection) => {
        try {
            const result = await connection.execute(
                `SELECT p.pid, p.name
                 FROM Player p
                 WHERE NOT EXISTS (
                     SELECT t.tid
                     FROM Task t
                     WHERE NOT EXISTS (
                         SELECT pct.tid
                         FROM PlayerCompletesTask pct
                         WHERE pct.pid = p.pid
                           AND pct.tid = t.tid
                     )
                 )
                 ORDER BY p.pid`,
                [],
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            );

            return {
                success: true,
                data: result.rows
            };
        } catch (err) {
            console.error(err);
            return {
                success: false,
                message: err.message,
                data: []
            };
        }
    });
}

// Fetch all treasures
async function fetchTreasures() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT location, rarity, refresh_time, required_key
             FROM Treasure
             ORDER BY rarity DESC`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return result.rows;
    }).catch((err) => {
        console.error(err);
        return [];
    });
}

// Fetch all shops
async function fetchShops() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT sid, location, shop_name, storage
             FROM Shop
             ORDER BY sid`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return result.rows;
    }).catch((err) => {
        console.error(err);
        return [];
    });
}

// Fetch all save points
async function fetchSavePoints() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT save_id, location, number_of_saves, save_date
             FROM SavePoint
             ORDER BY save_id`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return result.rows;
    }).catch((err) => {
        console.error(err);
        return [];
    });
}

module.exports = {
    testOracleConnection,
    initiateAllTables,
    fetchBossEnemy,
    insertBossEnemy,
    fetchNonBossEnemy,
    insertNonBossEnemy,
    fetchPlayers,
    insertPlayer,
    updatePlayer,
    deleteBossEnemy,
    deleteNonBossEnemy,
    deletePlayer,
    selectNPCs,
    projectItems,
    projectShops,
    projectTreasures,
    joinTasksWithDetails,
    aggregateSavePointsByDate,
    aggregateEnemyHaving,
    nestedAggregationBossEnemy,
    divisionPlayersAllTasks,
    fetchTreasures,
    fetchShops,
    fetchSavePoints
};