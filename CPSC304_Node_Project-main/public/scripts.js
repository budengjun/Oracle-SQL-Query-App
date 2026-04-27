/*
 * These functions below are for various webpage functionalities. 
 * Each function serves to process data on the frontend:
 *      - Before sending requests to the backend.
 *      - After receiving responses from the backend.
 * 
 * To tailor them to your specific needs,
 * adjust or expand these functions to match both your 
 *   backend endpoints 
 * and 
 *   HTML structure.
 * 
 */

// Track selected projection columns for Ordering Requirements
let orderedItemColumns = [];
let orderedShopColumns = [];
let orderedTreasureColumns = [];

// This function checks the database connection and updates its status on the frontend.
async function checkDbConnection() {
    const statusElem = document.getElementById('dbStatus');
    const loadingGifElem = document.getElementById('loadingGif');

    const response = await fetch('/check-db-connection', {
        method: "GET"
    });

    // Hide the loading GIF once the response is received.
    loadingGifElem.style.display = 'none';
    // Display the statusElem's text in the placeholder.
    statusElem.style.display = 'inline';

    response.text()
    .then((text) => {
        statusElem.textContent = text;
    })
    .catch((error) => {
        statusElem.textContent = 'connection timed out';  // Adjust error handling if required.
    });
}

//fetch player
async function fetchAndDisplayPlayer() {
    const tableElement = document.getElementById('playerTable');
    const tableBody = tableElement.querySelector('tbody');
    const msg = document.getElementById('playerResultMsg');

    try {
        const response = await fetch('/player');
        const responseData = await response.json();
        const player = responseData.data;

        tableBody.innerHTML = '';

        if (!player || player.length === 0) {
            msg.textContent = 'No player found.';
            return;
        }

        msg.textContent = '';

        player.forEach(player => {
            const row = tableBody.insertRow();

            if (Array.isArray(player)) {
                row.insertCell(0).textContent = player[0];
                row.insertCell(1).textContent = player[1];
                row.insertCell(2).textContent = player[2];
                row.insertCell(3).textContent = player[3];
            } else {
                row.insertCell(0).textContent = player.PID ?? player.pid;
                row.insertCell(1).textContent = player.NAME ?? player.name;
                row.insertCell(2).textContent = player.PLAYER_LEVEL ?? player.player_level;
                row.insertCell(3).textContent = player.EXP ?? player.exp;
            }
        });
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error loading player.';
    }
}
//insert player
async function insertPlayer(event) {
    event.preventDefault();

    const pid = document.getElementById('playerPid').value;
    const name = document.getElementById('playerName').value;
    const player_level = document.getElementById('playerLevel').value;
    const exp = document.getElementById('playerExp').value;
    const msg = document.getElementById('insertPlayerResultMsg');

    try {
        const response = await fetch('/player', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ pid, name, player_level, exp })
        });

        const result = await response.json();

        if (response.ok && result.success) {
            msg.textContent = result.message;
            document.getElementById('insertPlayer').reset();
            fetchAndDisplayPlayer();
        } else {
            msg.textContent = result.message || 'Failed to insert player.';
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error inserting player.';
    }
}
//boss enemy
async function fetchAndDisplayBossEnemy() {
    const tableElement = document.getElementById('bossEnemyTable');
    const tableBody = tableElement.querySelector('tbody');
    const msg = document.getElementById('bossEnemyResultMsg');

    try {
        const response = await fetch('/boss-enemy');
        const responseData = await response.json();
        const bosses = responseData.data;

        tableBody.innerHTML = '';

        if (!bosses || bosses.length === 0) {
            msg.textContent = 'No boss enemy found.';
            return;
        }

        msg.textContent = '';

        bosses.forEach(boss => {
            const row = tableBody.insertRow();
            row.insertCell(0).textContent = boss.EID ?? boss.eid;
            row.insertCell(1).textContent = boss.NAME ?? boss.name;
            row.insertCell(2).textContent = boss.LOCATION ?? boss.location;
            row.insertCell(3).textContent = boss.ENEMY_LEVEL ?? boss.enemy_level;
            row.insertCell(4).textContent = boss.STAGE ?? boss.stage;
            row.insertCell(5).textContent = boss.SKILL ?? boss.skill;
            row.insertCell(6).textContent = boss.DIFFICULTY ?? boss.difficulty;
        });
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error loading boss enemy.';
    }
}
//insert boss
async function insertBossEnemy(event) {
    event.preventDefault();

    const eid = document.getElementById('bossEid').value;
    const name = document.getElementById('bossName').value;
    const location = document.getElementById('bossLocation').value;
    const enemy_level = document.getElementById('bossLevel').value;
    const stage = document.getElementById('bossStage').value;
    const skill = document.getElementById('bossSkill').value;
    const difficulty = document.getElementById('bossDifficulty').value;
    const msg = document.getElementById('insertBossEnemyResultMsg');

    try {
        const response = await fetch('/boss-enemy', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                eid,
                name,
                location,
                enemy_level,
                stage,
                skill,
                difficulty
            })
        });

        const result = await response.json();

        if (response.ok && result.success) {
            msg.textContent = result.message;
            document.getElementById('insertBossEnemy').reset();
            fetchAndDisplayBossEnemy();
        } else {
            msg.textContent = result.message || 'Failed to insert boss enemy.';
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error inserting boss enemy.';
    }
}
//fectch non-boss
async function fetchAndDisplayNonBossEnemy() {
    const tableElement = document.getElementById('nonBossEnemyTable');
    const tableBody = tableElement.querySelector('tbody');
    const msg = document.getElementById('nonBossEnemyResultMsg');

    try {
        const response = await fetch('/non-boss-enemy');
        const responseData = await response.json();
        const enemy= responseData.data;

        tableBody.innerHTML = '';

        if (!enemy || enemy.length === 0) {
            msg.textContent = 'No non-boss enemy found.';
            return;
        }

        msg.textContent = '';

        enemy.forEach(enemy => {
            const row = tableBody.insertRow();
            row.insertCell(0).textContent = enemy.EID ?? enemy.eid;
            row.insertCell(1).textContent = enemy.NAME ?? enemy.name;
            row.insertCell(2).textContent = enemy.LOCATION ?? enemy.location;
            row.insertCell(3).textContent = enemy.ENEMY_LEVEL ?? enemy.enemy_level;
            row.insertCell(4).textContent = enemy.ENEMY_COUNT ?? enemy.enemy_count;
        });
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error loading non-boss enemy.';
    }
}
//insert non-boss
async function insertNonBossEnemy(event) {
    event.preventDefault();

    const eid = document.getElementById('nonBossEid').value;
    const name = document.getElementById('nonBossName').value;
    const location = document.getElementById('nonBossLocation').value;
    const enemy_level = document.getElementById('nonBossLevel').value;
    const enemy_count = document.getElementById('nonBossCount').value;
    const msg = document.getElementById('insertNonBossEnemyResultMsg');

    try {
        const response = await fetch('/non-boss-enemy', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                eid,
                name,
                location,
                enemy_level,
                enemy_count
            })
        });

        const result = await response.json();

        if (response.ok && result.success) {
            msg.textContent = result.message;
            document.getElementById('insertNonBossEnemy').reset();
            fetchAndDisplayNonBossEnemy();
        } else {
            msg.textContent = result.message || 'Failed to insert non-boss enemy.';
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error inserting non-boss enemy.';
    }
}


// ============================================================
// RESET ALL PROJECT TABLES
// ============================================================
async function resetAllTables() {
    const msg = document.getElementById('resetAllResultMsg');
    msg.textContent = 'Resetting all tables...';

    try {
        const response = await fetch('/initiate-all-tables', { method: 'POST' });
        const result = await response.json();

        if (result.success) {
            msg.textContent = result.message;
            fetchTableData();
        } else {
            msg.textContent = 'Error: ' + (result.message || 'Failed to reset tables.');
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error resetting tables.';
    }
}

// ============================================================
// UPDATE PLAYER (partial update)
// ============================================================
async function updatePlayerHandler(event) {
    event.preventDefault();

    const pid = document.getElementById('updatePlayerPid').value;
    const name = document.getElementById('updatePlayerName').value || undefined;
    const player_level = document.getElementById('updatePlayerLevel').value || undefined;
    const exp = document.getElementById('updatePlayerExp').value || undefined;
    const msg = document.getElementById('updatePlayerResultMsg');

    const body = { pid };
    if (name) body.name = name;
    if (player_level) body.player_level = player_level;
    if (exp) body.exp = exp;

    try {
        const response = await fetch('/player/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        const result = await response.json();
        msg.textContent = result.message;
        if (result.success) {
            document.getElementById('updatePlayer').reset();
            fetchAndDisplayPlayer();
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error updating player.';
    }
}

// ============================================================
// DELETE BOSS / NON-BOSS / PLAYER
// ============================================================
async function deleteBossEnemyHandler(event) {
    event.preventDefault();
    const eid = document.getElementById('deleteBossEid').value;
    const msg = document.getElementById('deleteBossResultMsg');

    try {
        const response = await fetch('/boss-enemy/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ eid })
        });
        const result = await response.json();
        msg.textContent = result.message;
        if (result.success) {
            document.getElementById('deleteBossEnemy').reset();
            fetchAndDisplayBossEnemy();
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error deleting boss enemy.';
    }
}

async function deleteNonBossEnemyHandler(event) {
    event.preventDefault();
    const eid = document.getElementById('deleteNonBossEid').value;
    const msg = document.getElementById('deleteNonBossResultMsg');

    try {
        const response = await fetch('/non-boss-enemy/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ eid })
        });
        const result = await response.json();
        msg.textContent = result.message;
        if (result.success) {
            document.getElementById('deleteNonBossEnemy').reset();
            fetchAndDisplayNonBossEnemy();
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error deleting non-boss enemy.';
    }
}

async function deletePlayerHandler(event) {
    event.preventDefault();
    const pid = document.getElementById('deletePlayerPid').value;
    const msg = document.getElementById('deletePlayerResultMsg');

    try {
        const response = await fetch('/player/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pid })
        });
        const result = await response.json();
        msg.textContent = result.message;
        if (result.success) {
            document.getElementById('deletePlayer').reset();
            fetchAndDisplayPlayer();
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error deleting player.';
    }
}

// ============================================================
// SELECTION (NPC) — dynamic AND/OR conditions
// ============================================================
function addNpcCondition(connector) {
    const container = document.getElementById('npcConditions');
    const div = document.createElement('div');
    div.className = 'condition-row';
    div.innerHTML = `
        <strong>${connector}</strong>
        <select class="npcField">
            <option value="name">name</option>
            <option value="location">location</option>
            <option value="favorability">favorability</option>
            <option value="dialogue_context">dialogue_context</option>
        </select>
        <select class="npcOperator">
            <option value="=">=</option>
            <option value="!=">!=</option>
            <option value="<">&lt;</option>
            <option value="<=">&lt;=</option>
            <option value=">">&gt;</option>
            <option value=">=">&gt;=</option>
            <option value="LIKE">LIKE</option>
        </select>
        <input type="text" class="npcValue" placeholder="Value">
        <button type="button" onclick="this.parentElement.remove()">✕</button>
    `;
    container.appendChild(div);
}

async function searchNpc() {
    const rows = document.querySelectorAll('#npcConditions .condition-row');
    const conditions = [];

    rows.forEach((row, i) => {
        const field = row.querySelector('.npcField').value;
        const operator = row.querySelector('.npcOperator').value;
        const value = row.querySelector('.npcValue').value;
        if (!value) return;

        let connector = 'AND'; // default
        if (i > 0) {
            const strong = row.querySelector('strong');
            if (strong) connector = strong.textContent.trim();
        }

        conditions.push({ field, operator, value, connector });
    });

    const msg = document.getElementById('npcResultMsg');
    const table = document.getElementById('npcResultTable');

    try {
        const response = await fetch('/npc/select', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ conditions })
        });
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            msg.textContent = `Found ${result.data.length} NPC(s).`;
            table.style.display = '';

            // Build header
            const thead = table.querySelector('thead tr');
            thead.innerHTML = '';
            const keys = Object.keys(result.data[0]);
            keys.forEach(k => {
                const th = document.createElement('th');
                th.textContent = k;
                thead.appendChild(th);
            });

            // Build body
            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';
            result.data.forEach(row => {
                const tr = tbody.insertRow();
                keys.forEach(k => tr.insertCell().textContent = row[k]);
            });
        } else {
            msg.textContent = result.message || 'No NPCs found.';
            table.style.display = 'none';
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error searching NPCs.';
    }
}

// ============================================================
// PROJECTION (ITEM)
// ============================================================
async function projectItemsHandler() {
    const columns = [...orderedItemColumns];
    const msg = document.getElementById('itemResultMsg');
    const table = document.getElementById('itemResultTable');

    if (columns.length === 0) {
        msg.textContent = 'Please select at least one column.';
        table.style.display = 'none';
        return;
    }

    try {
        const response = await fetch('/item/project', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ columns })
        });
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            msg.textContent = `Found ${result.data.length} item(s).`;
            table.style.display = '';

            const thead = table.querySelector('thead tr');
            thead.innerHTML = '';
            columns.forEach(c => {
                const th = document.createElement('th');
                th.textContent = c;
                thead.appendChild(th);
            });

            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';
            result.data.forEach(row => {
                const tr = tbody.insertRow();
                const keys = Object.keys(row);
                keys.forEach(k => tr.insertCell().textContent = row[k]);
            });
        } else {
            msg.textContent = result.message || 'No items found.';
            table.style.display = 'none';
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error fetching items.';
    }
}

// ============================================================
// PROJECTION (SHOP)
// ============================================================
async function projectShopsHandler() {
    const columns = [...orderedShopColumns];
    const msg = document.getElementById('shopResultMsg');
    const table = document.getElementById('shopResultTable');

    if (columns.length === 0) {
        msg.textContent = 'Please select at least one column.';
        table.style.display = 'none';
        return;
    }

    try {
        const response = await fetch('/shop/project', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ columns })
        });
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            msg.textContent = `Found ${result.data.length} shop(s).`;
            table.style.display = '';

            const thead = table.querySelector('thead tr');
            thead.innerHTML = '';
            columns.forEach(c => {
                const th = document.createElement('th');
                th.textContent = c;
                thead.appendChild(th);
            });

            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';
            result.data.forEach(row => {
                const tr = tbody.insertRow();
                const keys = Object.keys(row);
                keys.forEach(k => tr.insertCell().textContent = row[k]);
            });
        } else {
            msg.textContent = result.message || 'No shops found.';
            table.style.display = 'none';
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error fetching shops.';
    }
}


// ============================================================
// PROJECTION (TREASURE)
// ============================================================
async function projectTreasuresHandler() {
    const columns = [...orderedTreasureColumns];
    const msg = document.getElementById('treasureResultMsg');
    const table = document.getElementById('treasureResultTable');

    if (columns.length === 0) {
        msg.textContent = 'Please select at least one column.';
        table.style.display = 'none';
        return;
    }

    try {
        const response = await fetch('/treasure/project', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ columns })
        });
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            msg.textContent = `Found ${result.data.length} treasure(s).`;
            table.style.display = '';

            const thead = table.querySelector('thead tr');
            thead.innerHTML = '';
            columns.forEach(c => {
                const th = document.createElement('th');
                th.textContent = c;
                thead.appendChild(th);
            });

            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';
            result.data.forEach(row => {
                const tr = tbody.insertRow();
                const keys = Object.keys(row);
                keys.forEach(k => tr.insertCell().textContent = row[k]);
            });
        } else {
            msg.textContent = result.message || 'No treasures found.';
            table.style.display = 'none';
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error fetching treasures.';
    }
}


// ============================================================
// JOIN (TASK)
// ============================================================
async function joinTasksHandler() {
    const minDifficulty = document.getElementById('joinMinDifficulty').value || 0;
    const msg = document.getElementById('joinResultMsg');
    const table = document.getElementById('joinResultTable');

    try {
        const response = await fetch(`/task/join?minDifficulty=${minDifficulty}`);
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            msg.textContent = `Found ${result.data.length} task(s).`;
            table.style.display = '';

            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';
            result.data.forEach(row => {
                const tr = tbody.insertRow();
                tr.insertCell().textContent = row.TID ?? row.tid;
                tr.insertCell().textContent = row.CONTEXT_SUMMARY ?? row.context_summary ?? '';
                tr.insertCell().textContent = row.DIFFICULTY ?? row.difficulty;
                tr.insertCell().textContent = row.PREREQUISITE_LEVEL ?? row.prerequisite_level ?? '';
                tr.insertCell().textContent = row.STORY_DIALOGUE ?? row.story_dialogue ?? '';
                tr.insertCell().textContent = row.TIME_LIMIT ?? row.time_limit ?? '';
                tr.insertCell().textContent = row.TASK_TYPE ?? row.task_type ?? '';
            });
        } else {
            msg.textContent = result.message || 'No tasks found.';
            table.style.display = 'none';
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error fetching tasks.';
    }
}

// ============================================================
// AGGREGATION GROUP BY (SAVEPOINT STATS)
// ============================================================
async function savepointStatsHandler() {
    const msg = document.getElementById('savepointStatsMsg');
    const table = document.getElementById('savepointStatsTable');

    try {
        const response = await fetch('/savepoint/stats');
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            msg.textContent = '';
            table.style.display = '';

            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';
            result.data.forEach(row => {
                const tr = tbody.insertRow();
                tr.insertCell().textContent = row.SAVE_DATE ?? row.save_date;
                tr.insertCell().textContent = row.SAVE_COUNT ?? row.save_count;
                tr.insertCell().textContent = row.AVG_SAVES ?? row.avg_saves;
            });
        } else {
            msg.textContent = result.message || 'No data found.';
            table.style.display = 'none';
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error fetching savepoint stats.';
    }
}

// ============================================================
// AGGREGATION HAVING (ENEMY)
// ============================================================
async function enemyHavingHandler() {
    const minAvgLevel = document.getElementById('havingMinAvg').value || 0;
    const msg = document.getElementById('havingResultMsg');
    const table = document.getElementById('havingResultTable');

    try {
        const response = await fetch(`/enemy/having?minAvgLevel=${minAvgLevel}`);
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            msg.textContent = '';
            table.style.display = '';

            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';
            result.data.forEach(row => {
                const tr = tbody.insertRow();
                tr.insertCell().textContent = row.LOCATION ?? row.location;
                tr.insertCell().textContent = row.ENEMY_COUNT ?? row.enemy_count;
                tr.insertCell().textContent = row.AVG_LEVEL ?? row.avg_level;
            });
        } else {
            msg.textContent = result.message || 'No locations match the criteria.';
            table.style.display = 'none';
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error fetching results.';
    }
}

// ============================================================
// NESTED AGGREGATION (BOSS ENEMY)
// ============================================================
async function nestedAggHandler() {
    const msg = document.getElementById('nestedAggMsg');
    const table = document.getElementById('nestedAggTable');

    try {
        const response = await fetch('/boss-enemy/nested-agg');
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            msg.textContent = '';
            table.style.display = '';

            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';
            result.data.forEach(row => {
                const tr = tbody.insertRow();
                tr.insertCell().textContent = row.STAGE ?? row.stage;
                tr.insertCell().textContent = row.AVG_DIFFICULTY ?? row.avg_difficulty;
            });
        } else {
            msg.textContent = result.message || 'No stages above average.';
            table.style.display = 'none';
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error fetching results.';
    }
}

// ============================================================
// DIVISION
// ============================================================
async function divisionHandler() {
    const msg = document.getElementById('divisionMsg');
    const table = document.getElementById('divisionTable');

    try {
        const response = await fetch('/player/completed-all-tasks');
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            msg.textContent = `Found ${result.data.length} player(s).`;
            table.style.display = '';

            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';
            result.data.forEach(row => {
                const tr = tbody.insertRow();
                tr.insertCell().textContent = row.PID ?? row.pid;
                tr.insertCell().textContent = row.NAME ?? row.name;
            });
        } else {
            msg.textContent = result.message || 'No players have completed all tasks.';
            table.style.display = 'none';
        }
    } catch (error) {
        console.error(error);
        msg.textContent = 'Error fetching results.';
    }
}


// ---------------------------------------------------------------
// Initializes the webpage functionalities.
// Add or remove event listeners based on the desired functionalities.
window.onload = function() {
    checkDbConnection();
    fetchTableData();

    // Initialize Projection Column Order Tracking
    document.querySelectorAll('.itemCol:checked').forEach(cb => orderedItemColumns.push(cb.value));
    document.querySelectorAll('.itemCol').forEach(cb => {
        cb.addEventListener('change', (e) => {
            if (e.target.checked) orderedItemColumns.push(e.target.value);
            else orderedItemColumns = orderedItemColumns.filter(v => v !== e.target.value);
        });
    });

    document.querySelectorAll('.shopCol:checked').forEach(cb => orderedShopColumns.push(cb.value));
    document.querySelectorAll('.shopCol').forEach(cb => {
        cb.addEventListener('change', (e) => {
            if (e.target.checked) orderedShopColumns.push(e.target.value);
            else orderedShopColumns = orderedShopColumns.filter(v => v !== e.target.value);
        });
    });

    document.querySelectorAll('.treasureCol:checked').forEach(cb => orderedTreasureColumns.push(cb.value));
    document.querySelectorAll('.treasureCol').forEach(cb => {
        cb.addEventListener('change', (e) => {
            if (e.target.checked) orderedTreasureColumns.push(e.target.value);
            else orderedTreasureColumns = orderedTreasureColumns.filter(v => v !== e.target.value);
        });
    });

    // Player
    document.getElementById('loadPlayer').addEventListener('click', fetchAndDisplayPlayer);
    document.getElementById('insertPlayer').addEventListener('submit', insertPlayer);
    document.getElementById('updatePlayer').addEventListener('submit', updatePlayerHandler);
    document.getElementById('deletePlayer').addEventListener('submit', deletePlayerHandler);

    // Boss Enemy
    document.getElementById('loadBossEnemy').addEventListener('click', fetchAndDisplayBossEnemy);
    document.getElementById('insertBossEnemy').addEventListener('submit', insertBossEnemy);
    document.getElementById('deleteBossEnemy').addEventListener('submit', deleteBossEnemyHandler);

    // Non-Boss Enemy
    document.getElementById('loadNonBossEnemy').addEventListener('click', fetchAndDisplayNonBossEnemy);
    document.getElementById('insertNonBossEnemy').addEventListener('submit', insertNonBossEnemy);
    document.getElementById('deleteNonBossEnemy').addEventListener('submit', deleteNonBossEnemyHandler);

    // Reset All Tables
    document.getElementById('resetAllTables').addEventListener('click', resetAllTables);

    // NPC Selection
    document.getElementById('addNpcConditionAnd').addEventListener('click', () => addNpcCondition('AND'));
    document.getElementById('addNpcConditionOr').addEventListener('click', () => addNpcCondition('OR'));
    document.getElementById('searchNpc').addEventListener('click', searchNpc);

    // Item Projection
    document.getElementById('projectItems').addEventListener('click', projectItemsHandler);

    // Shop Projection
    document.getElementById('projectShops').addEventListener('click', projectShopsHandler);

    // Treasure Projection
    document.getElementById('projectTreasures').addEventListener('click', projectTreasuresHandler);

    // JOIN
    document.getElementById('joinTasks').addEventListener('click', joinTasksHandler);

    // Aggregation GROUP BY
    document.getElementById('savepointStats').addEventListener('click', savepointStatsHandler);

    // Aggregation HAVING
    document.getElementById('enemyHaving').addEventListener('click', enemyHavingHandler);

    // Nested Aggregation
    document.getElementById('nestedAgg').addEventListener('click', nestedAggHandler);

    // Division
    document.getElementById('division').addEventListener('click', divisionHandler);
};

// General function to refresh the displayed table data.
function fetchTableData() {
    fetchAndDisplayBossEnemy();
    fetchAndDisplayNonBossEnemy();
    fetchAndDisplayPlayer();
}
