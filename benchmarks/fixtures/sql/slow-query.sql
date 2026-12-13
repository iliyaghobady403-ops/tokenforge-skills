SELECT p.id, p.name_1, sum(oi.qty_2) AS units
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
JOIN products p ON p.id = oi.product_id
WHERE o.created_at > now() - interval '30 days'
GROUP BY p.id, p.name_1
ORDER BY units DESC
LIMIT 20;
