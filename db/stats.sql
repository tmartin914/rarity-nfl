-- Daily activity: players who answered at least one question, players who finished all 7, average total.
SELECT day,
       COUNT(*) AS players,
       SUM(n = 7) AS finished,
       ROUND(AVG(CASE WHEN n = 7 THEN total END)) AS avg_total
FROM (SELECT day, player, COUNT(*) AS n, SUM(score) AS total FROM answers GROUP BY day, player)
GROUP BY day ORDER BY day DESC LIMIT 14;

-- All-time players, and how many came back on more than one day.
SELECT COUNT(*) AS players, SUM(days > 1) AS came_back
FROM (SELECT player, COUNT(DISTINCT day) AS days FROM answers GROUP BY player);
