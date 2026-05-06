-- Renombra al presidente de la Lista N°7 en los votos ya emitidos.
-- Idempotente: si ya se aplicó, no actualiza filas.

UPDATE vote
SET option = 'Lista N°7 Paredes Priscila (presidente)'
WHERE option = 'Lista N°7 Facundo Molina (presidente)';
