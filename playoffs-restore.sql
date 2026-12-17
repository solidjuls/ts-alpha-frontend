-- ============================================================
-- TOURNAMENT 345
-- ============================================================

UPDATE tournaments SET bracket_config = '{"matchContainerPrefix":"match","rounds":[{"key":"Round-1","title":"Round 1","subtitle":"May 1 - May 14","slotIdPrefix":"r1","slotIds":["r1-1","r1-2","r1-3","r1-4","r1-5","r1-6","r1-7","r1-8","r1-9","r1-10","r1-11","r1-12","r1-13","r1-14","r1-15","r1-16","r1-17","r1-18"]},{"key":"Round-2","title":"Round 2","subtitle":"May 15 - May 28","slotIdPrefix":"r2","slotIds":["r2-1","r2-2","r2-3","r2-4","r2-5","r2-6","r2-7","r2-8","r2-9","r2-10","r2-11","r2-12","r2-13","r2-14"]},{"key":"Octave-Finals","title":"Octave-Finals","subtitle":"May 29 - June 11","slotIdPrefix":"r3","slotIds":["r3-1","r3-2","r3-3","r3-4","r3-5","r3-6","r3-7","r3-8","r3-9","r3-10","r3-11","r3-12","r3-13","r3-14"]},{"key":"Quarter-Finals","title":"Quarter-Finals","subtitle":"June 12 - June 25","slotIdPrefix":"r4","slotIds":["r4-1","r4-2","r4-3","r4-4","r4-5","r4-6","r4-7","r4-8"]},{"key":"Semi-Finals","title":"Semi-Finals","subtitle":"June 26 - Jul 9","slotIdPrefix":"r5","slotIds":["r5-1","r5-2","r5-3","r5-4"]},{"key":"main-finals","title":"FINALS","slotIdPrefix":"r6","slotIds":["r6-1","r6-2"]}],"offsets":{"match-Round-2-3":"30px","match-Round-2-5":"70px","match-Quarter-Finals-2":"100px","match-Quarter-Finals-3":"120px","match-Semi-Finals-0":"60px","match-Semi-Finals-1":"120px","match-main-finals-0":"180px"}}' WHERE id = 345;

-- r1
UPDATE playoff_bracket SET `nextSquare` = 'r2-1' WHERE tournament_id = 345 AND playoffSquare = 'r1-1';
UPDATE playoff_bracket SET `nextSquare` = 'r2-1' WHERE tournament_id = 345 AND playoffSquare = 'r1-2';
UPDATE playoff_bracket SET `nextSquare` = 'r2-3' WHERE tournament_id = 345 AND playoffSquare = 'r1-3';
UPDATE playoff_bracket SET `nextSquare` = 'r2-3' WHERE tournament_id = 345 AND playoffSquare = 'r1-4';
UPDATE playoff_bracket SET `nextSquare` = 'r2-5' WHERE tournament_id = 345 AND playoffSquare = 'r1-5';
UPDATE playoff_bracket SET `nextSquare` = 'r2-5' WHERE tournament_id = 345 AND playoffSquare = 'r1-6';
UPDATE playoff_bracket SET `nextSquare` = 'r2-7' WHERE tournament_id = 345 AND playoffSquare = 'r1-7';
UPDATE playoff_bracket SET `nextSquare` = 'r2-7' WHERE tournament_id = 345 AND playoffSquare = 'r1-8';
UPDATE playoff_bracket SET `nextSquare` = 'r2-7' WHERE tournament_id = 345 AND playoffSquare = 'r1-9';
UPDATE playoff_bracket SET `nextSquare` = 'r2-7' WHERE tournament_id = 345 AND playoffSquare = 'r1-10';
UPDATE playoff_bracket SET `nextSquare` = 'r2-9' WHERE tournament_id = 345 AND playoffSquare = 'r1-11';
UPDATE playoff_bracket SET `nextSquare` = 'r2-9' WHERE tournament_id = 345 AND playoffSquare = 'r1-12';
UPDATE playoff_bracket SET `nextSquare` = 'r2-11' WHERE tournament_id = 345 AND playoffSquare = 'r1-13';
UPDATE playoff_bracket SET `nextSquare` = 'r2-11' WHERE tournament_id = 345 AND playoffSquare = 'r1-14';
UPDATE playoff_bracket SET `nextSquare` = 'r2-11' WHERE tournament_id = 345 AND playoffSquare = 'r1-15';
UPDATE playoff_bracket SET `nextSquare` = 'r2-11' WHERE tournament_id = 345 AND playoffSquare = 'r1-16';
UPDATE playoff_bracket SET `nextSquare` = 'r2-13' WHERE tournament_id = 345 AND playoffSquare = 'r1-17';
UPDATE playoff_bracket SET `nextSquare` = 'r2-13' WHERE tournament_id = 345 AND playoffSquare = 'r1-18';
-- r2
UPDATE playoff_bracket SET `nextSquare` = 'r3-1' WHERE tournament_id = 345 AND playoffSquare = 'r2-1';
UPDATE playoff_bracket SET `nextSquare` = 'r3-1' WHERE tournament_id = 345 AND playoffSquare = 'r2-2';
UPDATE playoff_bracket SET `nextSquare` = 'r3-3' WHERE tournament_id = 345 AND playoffSquare = 'r2-3';
UPDATE playoff_bracket SET `nextSquare` = 'r3-3' WHERE tournament_id = 345 AND playoffSquare = 'r2-4';
UPDATE playoff_bracket SET `nextSquare` = 'r3-5' WHERE tournament_id = 345 AND playoffSquare = 'r2-5';
UPDATE playoff_bracket SET `nextSquare` = 'r3-5' WHERE tournament_id = 345 AND playoffSquare = 'r2-6';
UPDATE playoff_bracket SET `nextSquare` = 'r3-7' WHERE tournament_id = 345 AND playoffSquare = 'r2-7';
UPDATE playoff_bracket SET `nextSquare` = 'r3-7' WHERE tournament_id = 345 AND playoffSquare = 'r2-8';
UPDATE playoff_bracket SET `nextSquare` = 'r3-9' WHERE tournament_id = 345 AND playoffSquare = 'r2-9';
UPDATE playoff_bracket SET `nextSquare` = 'r3-9' WHERE tournament_id = 345 AND playoffSquare = 'r2-10';
UPDATE playoff_bracket SET `nextSquare` = 'r3-11' WHERE tournament_id = 345 AND playoffSquare = 'r2-11';
UPDATE playoff_bracket SET `nextSquare` = 'r3-11' WHERE tournament_id = 345 AND playoffSquare = 'r2-12';
UPDATE playoff_bracket SET `nextSquare` = 'r3-13' WHERE tournament_id = 345 AND playoffSquare = 'r2-13';
UPDATE playoff_bracket SET `nextSquare` = 'r3-13' WHERE tournament_id = 345 AND playoffSquare = 'r2-14';
-- r3
UPDATE playoff_bracket SET `nextSquare` = 'r4-1' WHERE tournament_id = 345 AND playoffSquare = 'r3-1';
UPDATE playoff_bracket SET `nextSquare` = 'r4-1' WHERE tournament_id = 345 AND playoffSquare = 'r3-2';
UPDATE playoff_bracket SET `nextSquare` = 'r4-3' WHERE tournament_id = 345 AND playoffSquare = 'r3-3';
UPDATE playoff_bracket SET `nextSquare` = 'r4-3' WHERE tournament_id = 345 AND playoffSquare = 'r3-4';
UPDATE playoff_bracket SET `nextSquare` = 'r4-3' WHERE tournament_id = 345 AND playoffSquare = 'r3-5';
UPDATE playoff_bracket SET `nextSquare` = 'r4-3' WHERE tournament_id = 345 AND playoffSquare = 'r3-6';
UPDATE playoff_bracket SET `nextSquare` = 'r4-5' WHERE tournament_id = 345 AND playoffSquare = 'r3-7';
UPDATE playoff_bracket SET `nextSquare` = 'r4-5' WHERE tournament_id = 345 AND playoffSquare = 'r3-8';
UPDATE playoff_bracket SET `nextSquare` = 'r4-5' WHERE tournament_id = 345 AND playoffSquare = 'r3-9';
UPDATE playoff_bracket SET `nextSquare` = 'r4-5' WHERE tournament_id = 345 AND playoffSquare = 'r3-10';
UPDATE playoff_bracket SET `nextSquare` = 'r4-7' WHERE tournament_id = 345 AND playoffSquare = 'r3-11';
UPDATE playoff_bracket SET `nextSquare` = 'r4-7' WHERE tournament_id = 345 AND playoffSquare = 'r3-12';
UPDATE playoff_bracket SET `nextSquare` = 'r4-7' WHERE tournament_id = 345 AND playoffSquare = 'r3-13';
UPDATE playoff_bracket SET `nextSquare` = 'r4-7' WHERE tournament_id = 345 AND playoffSquare = 'r3-14';
-- r4
UPDATE playoff_bracket SET `nextSquare` = 'r5-1' WHERE tournament_id = 345 AND playoffSquare = 'r4-1';
UPDATE playoff_bracket SET `nextSquare` = 'r5-1' WHERE tournament_id = 345 AND playoffSquare = 'r4-2';
UPDATE playoff_bracket SET `nextSquare` = 'r5-1' WHERE tournament_id = 345 AND playoffSquare = 'r4-3';
UPDATE playoff_bracket SET `nextSquare` = 'r5-1' WHERE tournament_id = 345 AND playoffSquare = 'r4-4';
UPDATE playoff_bracket SET `nextSquare` = 'r5-3' WHERE tournament_id = 345 AND playoffSquare = 'r4-5';
UPDATE playoff_bracket SET `nextSquare` = 'r5-3' WHERE tournament_id = 345 AND playoffSquare = 'r4-6';
UPDATE playoff_bracket SET `nextSquare` = 'r5-3' WHERE tournament_id = 345 AND playoffSquare = 'r4-7';
UPDATE playoff_bracket SET `nextSquare` = 'r5-3' WHERE tournament_id = 345 AND playoffSquare = 'r4-8';
-- r5
UPDATE playoff_bracket SET `nextSquare` = 'r6-1' WHERE tournament_id = 345 AND playoffSquare = 'r5-1';
UPDATE playoff_bracket SET `nextSquare` = 'r6-1' WHERE tournament_id = 345 AND playoffSquare = 'r5-2';
UPDATE playoff_bracket SET `nextSquare` = 'r6-1' WHERE tournament_id = 345 AND playoffSquare = 'r5-3';
UPDATE playoff_bracket SET `nextSquare` = 'r6-1' WHERE tournament_id = 345 AND playoffSquare = 'r5-4';

DELETE FROM playoff_bracket WHERE tournament_id = 345 AND playoffSquare = '';

-- ============================================================
-- TOURNAMENT 347
-- ============================================================

UPDATE tournaments SET bracket_config = '{"matchContainerPrefix":"match","rounds":[{"key":"Round-1","title":"Round 1","subtitle":"May 1 - May 14","slotIdPrefix":"r1","slotIds":["r1-1","r1-2","r1-3","r1-4","r1-5","r1-6","r1-7","r1-8","r1-9","r1-10","r1-11","r1-12","r1-13","r1-14","r1-15","r1-16","r1-17","r1-18"]},{"key":"Round-2","title":"Round 2","subtitle":"May 15 - May 28","slotIdPrefix":"r2","slotIds":["r2-1","r2-2","r2-3","r2-4","r2-5","r2-6","r2-7","r2-8","r2-9","r2-10","r2-11","r2-12","r2-13","r2-14"]},{"key":"Octave-Finals","title":"Octave-Finals","subtitle":"May 29 - June 11","slotIdPrefix":"r3","slotIds":["r3-1","r3-2","r3-3","r3-4","r3-5","r3-6","r3-7","r3-8","r3-9","r3-10","r3-11","r3-12","r3-13","r3-14"]},{"key":"Quarter-Finals","title":"Quarter-Finals","subtitle":"June 12 - June 25","slotIdPrefix":"r4","slotIds":["r4-1","r4-2","r4-3","r4-4","r4-5","r4-6","r4-7","r4-8"]},{"key":"Semi-Finals","title":"Semi-Finals","subtitle":"June 26 - Jul 9","slotIdPrefix":"r5","slotIds":["r5-1","r5-2","r5-3","r5-4"]},{"key":"main-finals","title":"FINALS","slotIdPrefix":"r6","slotIds":["r6-1","r6-2"]}],"offsets":{"match-Round-2-3":"30px","match-Round-2-5":"70px","match-Quarter-Finals-2":"100px","match-Quarter-Finals-3":"120px","match-Semi-Finals-0":"60px","match-Semi-Finals-1":"120px","match-main-finals-0":"180px"}}' WHERE id = 347;

-- r1
UPDATE playoff_bracket SET `nextSquare` = 'r2-1' WHERE tournament_id = 347 AND playoffSquare = 'r1-1';
UPDATE playoff_bracket SET `nextSquare` = 'r2-1' WHERE tournament_id = 347 AND playoffSquare = 'r1-2';
UPDATE playoff_bracket SET `nextSquare` = 'r2-3' WHERE tournament_id = 347 AND playoffSquare = 'r1-3';
UPDATE playoff_bracket SET `nextSquare` = 'r2-3' WHERE tournament_id = 347 AND playoffSquare = 'r1-4';
UPDATE playoff_bracket SET `nextSquare` = 'r2-5' WHERE tournament_id = 347 AND playoffSquare = 'r1-5';
UPDATE playoff_bracket SET `nextSquare` = 'r2-5' WHERE tournament_id = 347 AND playoffSquare = 'r1-6';
UPDATE playoff_bracket SET `nextSquare` = 'r2-7' WHERE tournament_id = 347 AND playoffSquare = 'r1-7';
UPDATE playoff_bracket SET `nextSquare` = 'r2-7' WHERE tournament_id = 347 AND playoffSquare = 'r1-8';
UPDATE playoff_bracket SET `nextSquare` = 'r2-7' WHERE tournament_id = 347 AND playoffSquare = 'r1-9';
UPDATE playoff_bracket SET `nextSquare` = 'r2-7' WHERE tournament_id = 347 AND playoffSquare = 'r1-10';
UPDATE playoff_bracket SET `nextSquare` = 'r2-9' WHERE tournament_id = 347 AND playoffSquare = 'r1-11';
UPDATE playoff_bracket SET `nextSquare` = 'r2-9' WHERE tournament_id = 347 AND playoffSquare = 'r1-12';
UPDATE playoff_bracket SET `nextSquare` = 'r2-11' WHERE tournament_id = 347 AND playoffSquare = 'r1-13';
UPDATE playoff_bracket SET `nextSquare` = 'r2-11' WHERE tournament_id = 347 AND playoffSquare = 'r1-14';
UPDATE playoff_bracket SET `nextSquare` = 'r2-11' WHERE tournament_id = 347 AND playoffSquare = 'r1-15';
UPDATE playoff_bracket SET `nextSquare` = 'r2-11' WHERE tournament_id = 347 AND playoffSquare = 'r1-16';
UPDATE playoff_bracket SET `nextSquare` = 'r2-13' WHERE tournament_id = 347 AND playoffSquare = 'r1-17';
UPDATE playoff_bracket SET `nextSquare` = 'r2-13' WHERE tournament_id = 347 AND playoffSquare = 'r1-18';
-- r2
UPDATE playoff_bracket SET `nextSquare` = 'r3-1' WHERE tournament_id = 347 AND playoffSquare = 'r2-1';
UPDATE playoff_bracket SET `nextSquare` = 'r3-1' WHERE tournament_id = 347 AND playoffSquare = 'r2-2';
UPDATE playoff_bracket SET `nextSquare` = 'r3-3' WHERE tournament_id = 347 AND playoffSquare = 'r2-3';
UPDATE playoff_bracket SET `nextSquare` = 'r3-3' WHERE tournament_id = 347 AND playoffSquare = 'r2-4';
UPDATE playoff_bracket SET `nextSquare` = 'r3-5' WHERE tournament_id = 347 AND playoffSquare = 'r2-5';
UPDATE playoff_bracket SET `nextSquare` = 'r3-5' WHERE tournament_id = 347 AND playoffSquare = 'r2-6';
UPDATE playoff_bracket SET `nextSquare` = 'r3-7' WHERE tournament_id = 347 AND playoffSquare = 'r2-7';
UPDATE playoff_bracket SET `nextSquare` = 'r3-7' WHERE tournament_id = 347 AND playoffSquare = 'r2-8';
UPDATE playoff_bracket SET `nextSquare` = 'r3-9' WHERE tournament_id = 347 AND playoffSquare = 'r2-9';
UPDATE playoff_bracket SET `nextSquare` = 'r3-9' WHERE tournament_id = 347 AND playoffSquare = 'r2-10';
UPDATE playoff_bracket SET `nextSquare` = 'r3-11' WHERE tournament_id = 347 AND playoffSquare = 'r2-11';
UPDATE playoff_bracket SET `nextSquare` = 'r3-11' WHERE tournament_id = 347 AND playoffSquare = 'r2-12';
UPDATE playoff_bracket SET `nextSquare` = 'r3-13' WHERE tournament_id = 347 AND playoffSquare = 'r2-13';
UPDATE playoff_bracket SET `nextSquare` = 'r3-13' WHERE tournament_id = 347 AND playoffSquare = 'r2-14';
-- r3
UPDATE playoff_bracket SET `nextSquare` = 'r4-1' WHERE tournament_id = 347 AND playoffSquare = 'r3-1';
UPDATE playoff_bracket SET `nextSquare` = 'r4-1' WHERE tournament_id = 347 AND playoffSquare = 'r3-2';
UPDATE playoff_bracket SET `nextSquare` = 'r4-3' WHERE tournament_id = 347 AND playoffSquare = 'r3-3';
UPDATE playoff_bracket SET `nextSquare` = 'r4-3' WHERE tournament_id = 347 AND playoffSquare = 'r3-4';
UPDATE playoff_bracket SET `nextSquare` = 'r4-3' WHERE tournament_id = 347 AND playoffSquare = 'r3-5';
UPDATE playoff_bracket SET `nextSquare` = 'r4-3' WHERE tournament_id = 347 AND playoffSquare = 'r3-6';
UPDATE playoff_bracket SET `nextSquare` = 'r4-5' WHERE tournament_id = 347 AND playoffSquare = 'r3-7';
UPDATE playoff_bracket SET `nextSquare` = 'r4-5' WHERE tournament_id = 347 AND playoffSquare = 'r3-8';
UPDATE playoff_bracket SET `nextSquare` = 'r4-5' WHERE tournament_id = 347 AND playoffSquare = 'r3-9';
UPDATE playoff_bracket SET `nextSquare` = 'r4-5' WHERE tournament_id = 347 AND playoffSquare = 'r3-10';
UPDATE playoff_bracket SET `nextSquare` = 'r4-7' WHERE tournament_id = 347 AND playoffSquare = 'r3-11';
UPDATE playoff_bracket SET `nextSquare` = 'r4-7' WHERE tournament_id = 347 AND playoffSquare = 'r3-12';
UPDATE playoff_bracket SET `nextSquare` = 'r4-7' WHERE tournament_id = 347 AND playoffSquare = 'r3-13';
UPDATE playoff_bracket SET `nextSquare` = 'r4-7' WHERE tournament_id = 347 AND playoffSquare = 'r3-14';
-- r4
UPDATE playoff_bracket SET `nextSquare` = 'r5-1' WHERE tournament_id = 347 AND playoffSquare = 'r4-1';
UPDATE playoff_bracket SET `nextSquare` = 'r5-1' WHERE tournament_id = 347 AND playoffSquare = 'r4-2';
UPDATE playoff_bracket SET `nextSquare` = 'r5-1' WHERE tournament_id = 347 AND playoffSquare = 'r4-3';
UPDATE playoff_bracket SET `nextSquare` = 'r5-1' WHERE tournament_id = 347 AND playoffSquare = 'r4-4';
UPDATE playoff_bracket SET `nextSquare` = 'r5-3' WHERE tournament_id = 347 AND playoffSquare = 'r4-5';
UPDATE playoff_bracket SET `nextSquare` = 'r5-3' WHERE tournament_id = 347 AND playoffSquare = 'r4-6';
UPDATE playoff_bracket SET `nextSquare` = 'r5-3' WHERE tournament_id = 347 AND playoffSquare = 'r4-7';
UPDATE playoff_bracket SET `nextSquare` = 'r5-3' WHERE tournament_id = 347 AND playoffSquare = 'r4-8';
-- r5
UPDATE playoff_bracket SET `nextSquare` = 'r6-1' WHERE tournament_id = 347 AND playoffSquare = 'r5-1';
UPDATE playoff_bracket SET `nextSquare` = 'r6-1' WHERE tournament_id = 347 AND playoffSquare = 'r5-2';
UPDATE playoff_bracket SET `nextSquare` = 'r6-1' WHERE tournament_id = 347 AND playoffSquare = 'r5-3';
UPDATE playoff_bracket SET `nextSquare` = 'r6-1' WHERE tournament_id = 347 AND playoffSquare = 'r5-4';

DELETE FROM playoff_bracket WHERE tournament_id = 347 AND playoffSquare = '';

-- ============================================================
-- TOURNAMENT 346
-- ============================================================

UPDATE tournaments SET bracket_config = '{"matchContainerPrefix":"match-silver","rounds":[{"key":"Round-1","title":"Round 1","subtitle":"May 1 - May 14","slotIdPrefix":"r1","slotIds":["r1-1","r1-2","r1-3","r1-4","r1-5","r1-6","r1-7","r1-8","r1-9","r1-10","r1-11","r1-12","r1-13","r1-14","r1-15","r1-16","r1-17","r1-18","r1-19","r1-20"]},{"key":"Round-2","title":"Round 2","subtitle":"May 15 - May 28","slotIdPrefix":"r2","slotIds":["r2-1","r2-2","r2-3","r2-4","r2-5","r2-6","r2-7","r2-8","r2-9","r2-10","r2-11","r2-12","r2-13","r2-14","r2-15","r2-16","r2-17","r2-18","r2-19","r2-20","r2-21","r2-22","r2-23","r2-24","r2-25","r2-26"]},{"key":"Round-3","title":"Round 3","subtitle":"May 29 - June 11","slotIdPrefix":"r3","slotIds":["r3-1","r3-2","r3-3","r3-4","r3-5","r3-6","r3-7","r3-8","r3-9","r3-10","r3-11","r3-12","r3-13","r3-14","r3-15","r3-16","r3-17","r3-18","r3-19","r3-20","r3-21","r3-22"]},{"key":"Round-4","title":"Round 4","subtitle":"June 12 - June 25","slotIdPrefix":"r4","slotIds":["r4-1","r4-2","r4-3","r4-4","r4-5","r4-6","r4-7","r4-8","r4-9","r4-10","r4-11","r4-12","r4-13","r4-14","r4-15","r4-16","r4-17","r4-18"]},{"key":"Round-5","title":"Round 5","subtitle":"June 26 - Jul 9","slotIdPrefix":"r5","slotIds":["r5-1","r5-2","r5-3","r5-4","r5-5","r5-6","r5-7","r5-8","r5-9","r5-10","r5-11","r5-12","r5-13","r5-14","r5-15","r5-16"]},{"key":"Round-6","title":"Round 6","subtitle":"Jul 10 - Jul 23","slotIdPrefix":"r6","slotIds":["r6-1","r6-2","r6-3","r6-4","r6-5","r6-6","r6-7","r6-8"]},{"key":"Round-7","title":"Round 7","subtitle":"Jul 24 - Aug 6","slotIdPrefix":"r7","slotIds":["r7-1","r7-2","r7-3","r7-4"]},{"key":"Round-8","title":"Round 8","subtitle":"Aug 7 - Aug 20","slotIdPrefix":"r8","slotIds":["r8-1","r8-2"]}],"offsets":{"match-silver-Round-1-0":"136px","match-silver-Round-1-6":"68px","match-silver-Round-3-0":"40px","match-silver-Round-3-4":"100px","match-silver-Round-4-0":"100px","match-silver-Round-4-3":"100px","match-silver-Round-4-5":"80px","match-silver-Round-5-0":"80px","match-silver-Round-5-1":"60px","match-silver-Round-5-2":"60px","match-silver-Round-5-3":"40px","match-silver-Round-5-4":"60px","match-silver-Round-6-0":"120px","match-silver-Round-6-1":"120px","match-silver-Round-6-2":"120px","match-silver-Round-6-3":"120px","match-silver-Round-7-0":"200px","match-silver-Round-7-1":"280px","match-silver-Round-8-0":"380px"}}' WHERE id = 346;

-- r1
UPDATE playoff_bracket SET `nextSquare` = 'r2-5' WHERE tournament_id = 346 AND playoffSquare = 'r1-1';
UPDATE playoff_bracket SET `nextSquare` = 'r2-5' WHERE tournament_id = 346 AND playoffSquare = 'r1-2';
UPDATE playoff_bracket SET `nextSquare` = 'r2-7' WHERE tournament_id = 346 AND playoffSquare = 'r1-3';
UPDATE playoff_bracket SET `nextSquare` = 'r2-7' WHERE tournament_id = 346 AND playoffSquare = 'r1-4';
UPDATE playoff_bracket SET `nextSquare` = 'r2-9' WHERE tournament_id = 346 AND playoffSquare = 'r1-5';
UPDATE playoff_bracket SET `nextSquare` = 'r2-9' WHERE tournament_id = 346 AND playoffSquare = 'r1-6';
UPDATE playoff_bracket SET `nextSquare` = 'r2-11' WHERE tournament_id = 346 AND playoffSquare = 'r1-7';
UPDATE playoff_bracket SET `nextSquare` = 'r2-11' WHERE tournament_id = 346 AND playoffSquare = 'r1-8';
UPDATE playoff_bracket SET `nextSquare` = 'r2-13' WHERE tournament_id = 346 AND playoffSquare = 'r1-9';
UPDATE playoff_bracket SET `nextSquare` = 'r2-13' WHERE tournament_id = 346 AND playoffSquare = 'r1-10';
UPDATE playoff_bracket SET `nextSquare` = 'r2-15' WHERE tournament_id = 346 AND playoffSquare = 'r1-11';
UPDATE playoff_bracket SET `nextSquare` = 'r2-15' WHERE tournament_id = 346 AND playoffSquare = 'r1-12';
UPDATE playoff_bracket SET `nextSquare` = 'r2-19' WHERE tournament_id = 346 AND playoffSquare = 'r1-13';
UPDATE playoff_bracket SET `nextSquare` = 'r2-19' WHERE tournament_id = 346 AND playoffSquare = 'r1-14';
UPDATE playoff_bracket SET `nextSquare` = 'r2-21' WHERE tournament_id = 346 AND playoffSquare = 'r1-15';
UPDATE playoff_bracket SET `nextSquare` = 'r2-21' WHERE tournament_id = 346 AND playoffSquare = 'r1-16';
UPDATE playoff_bracket SET `nextSquare` = 'r2-23' WHERE tournament_id = 346 AND playoffSquare = 'r1-17';
UPDATE playoff_bracket SET `nextSquare` = 'r2-23' WHERE tournament_id = 346 AND playoffSquare = 'r1-18';
UPDATE playoff_bracket SET `nextSquare` = 'r2-25' WHERE tournament_id = 346 AND playoffSquare = 'r1-19';
UPDATE playoff_bracket SET `nextSquare` = 'r2-25' WHERE tournament_id = 346 AND playoffSquare = 'r1-20';
-- r2
UPDATE playoff_bracket SET `nextSquare` = 'r3-1' WHERE tournament_id = 346 AND playoffSquare = 'r2-1';
UPDATE playoff_bracket SET `nextSquare` = 'r3-1' WHERE tournament_id = 346 AND playoffSquare = 'r2-2';
UPDATE playoff_bracket SET `nextSquare` = 'r3-3' WHERE tournament_id = 346 AND playoffSquare = 'r2-3';
UPDATE playoff_bracket SET `nextSquare` = 'r3-3' WHERE tournament_id = 346 AND playoffSquare = 'r2-4';
UPDATE playoff_bracket SET `nextSquare` = 'r3-5' WHERE tournament_id = 346 AND playoffSquare = 'r2-5';
UPDATE playoff_bracket SET `nextSquare` = 'r3-5' WHERE tournament_id = 346 AND playoffSquare = 'r2-6';
UPDATE playoff_bracket SET `nextSquare` = 'r3-5' WHERE tournament_id = 346 AND playoffSquare = 'r2-7';
UPDATE playoff_bracket SET `nextSquare` = 'r3-5' WHERE tournament_id = 346 AND playoffSquare = 'r2-8';
UPDATE playoff_bracket SET `nextSquare` = 'r3-7' WHERE tournament_id = 346 AND playoffSquare = 'r2-9';
UPDATE playoff_bracket SET `nextSquare` = 'r3-7' WHERE tournament_id = 346 AND playoffSquare = 'r2-10';
UPDATE playoff_bracket SET `nextSquare` = 'r3-7' WHERE tournament_id = 346 AND playoffSquare = 'r2-11';
UPDATE playoff_bracket SET `nextSquare` = 'r3-7' WHERE tournament_id = 346 AND playoffSquare = 'r2-12';
UPDATE playoff_bracket SET `nextSquare` = 'r3-9' WHERE tournament_id = 346 AND playoffSquare = 'r2-13';
UPDATE playoff_bracket SET `nextSquare` = 'r3-9' WHERE tournament_id = 346 AND playoffSquare = 'r2-14';
UPDATE playoff_bracket SET `nextSquare` = 'r3-11' WHERE tournament_id = 346 AND playoffSquare = 'r2-15';
UPDATE playoff_bracket SET `nextSquare` = 'r3-11' WHERE tournament_id = 346 AND playoffSquare = 'r2-16';
UPDATE playoff_bracket SET `nextSquare` = 'r3-13' WHERE tournament_id = 346 AND playoffSquare = 'r2-17';
UPDATE playoff_bracket SET `nextSquare` = 'r3-13' WHERE tournament_id = 346 AND playoffSquare = 'r2-18';
UPDATE playoff_bracket SET `nextSquare` = 'r3-15' WHERE tournament_id = 346 AND playoffSquare = 'r2-19';
UPDATE playoff_bracket SET `nextSquare` = 'r3-15' WHERE tournament_id = 346 AND playoffSquare = 'r2-20';
UPDATE playoff_bracket SET `nextSquare` = 'r3-17' WHERE tournament_id = 346 AND playoffSquare = 'r2-21';
UPDATE playoff_bracket SET `nextSquare` = 'r3-17' WHERE tournament_id = 346 AND playoffSquare = 'r2-22';
UPDATE playoff_bracket SET `nextSquare` = 'r3-19' WHERE tournament_id = 346 AND playoffSquare = 'r2-23';
UPDATE playoff_bracket SET `nextSquare` = 'r3-19' WHERE tournament_id = 346 AND playoffSquare = 'r2-24';
UPDATE playoff_bracket SET `nextSquare` = 'r3-21' WHERE tournament_id = 346 AND playoffSquare = 'r2-25';
UPDATE playoff_bracket SET `nextSquare` = 'r3-21' WHERE tournament_id = 346 AND playoffSquare = 'r2-26';
-- r3
UPDATE playoff_bracket SET `nextSquare` = 'r4-1' WHERE tournament_id = 346 AND playoffSquare = 'r3-1';
UPDATE playoff_bracket SET `nextSquare` = 'r4-1' WHERE tournament_id = 346 AND playoffSquare = 'r3-2';
UPDATE playoff_bracket SET `nextSquare` = 'r4-1' WHERE tournament_id = 346 AND playoffSquare = 'r3-3';
UPDATE playoff_bracket SET `nextSquare` = 'r4-1' WHERE tournament_id = 346 AND playoffSquare = 'r3-4';
UPDATE playoff_bracket SET `nextSquare` = 'r4-3' WHERE tournament_id = 346 AND playoffSquare = 'r3-5';
UPDATE playoff_bracket SET `nextSquare` = 'r4-3' WHERE tournament_id = 346 AND playoffSquare = 'r3-6';
UPDATE playoff_bracket SET `nextSquare` = 'r4-5' WHERE tournament_id = 346 AND playoffSquare = 'r3-7';
UPDATE playoff_bracket SET `nextSquare` = 'r4-5' WHERE tournament_id = 346 AND playoffSquare = 'r3-8';
UPDATE playoff_bracket SET `nextSquare` = 'r4-7' WHERE tournament_id = 346 AND playoffSquare = 'r3-9';
UPDATE playoff_bracket SET `nextSquare` = 'r4-7' WHERE tournament_id = 346 AND playoffSquare = 'r3-10';
UPDATE playoff_bracket SET `nextSquare` = 'r4-9' WHERE tournament_id = 346 AND playoffSquare = 'r3-11';
UPDATE playoff_bracket SET `nextSquare` = 'r4-9' WHERE tournament_id = 346 AND playoffSquare = 'r3-12';
UPDATE playoff_bracket SET `nextSquare` = 'r4-11' WHERE tournament_id = 346 AND playoffSquare = 'r3-13';
UPDATE playoff_bracket SET `nextSquare` = 'r4-11' WHERE tournament_id = 346 AND playoffSquare = 'r3-14';
UPDATE playoff_bracket SET `nextSquare` = 'r4-11' WHERE tournament_id = 346 AND playoffSquare = 'r3-15';
UPDATE playoff_bracket SET `nextSquare` = 'r4-11' WHERE tournament_id = 346 AND playoffSquare = 'r3-16';
UPDATE playoff_bracket SET `nextSquare` = 'r4-13' WHERE tournament_id = 346 AND playoffSquare = 'r3-17';
UPDATE playoff_bracket SET `nextSquare` = 'r4-13' WHERE tournament_id = 346 AND playoffSquare = 'r3-18';
UPDATE playoff_bracket SET `nextSquare` = 'r4-15' WHERE tournament_id = 346 AND playoffSquare = 'r3-19';
UPDATE playoff_bracket SET `nextSquare` = 'r4-15' WHERE tournament_id = 346 AND playoffSquare = 'r3-20';
UPDATE playoff_bracket SET `nextSquare` = 'r4-17' WHERE tournament_id = 346 AND playoffSquare = 'r3-21';
UPDATE playoff_bracket SET `nextSquare` = 'r4-17' WHERE tournament_id = 346 AND playoffSquare = 'r3-22';
-- r4
UPDATE playoff_bracket SET `nextSquare` = 'r5-1' WHERE tournament_id = 346 AND playoffSquare = 'r4-1';
UPDATE playoff_bracket SET `nextSquare` = 'r5-1' WHERE tournament_id = 346 AND playoffSquare = 'r4-2';
UPDATE playoff_bracket SET `nextSquare` = 'r5-3' WHERE tournament_id = 346 AND playoffSquare = 'r4-3';
UPDATE playoff_bracket SET `nextSquare` = 'r5-3' WHERE tournament_id = 346 AND playoffSquare = 'r4-4';
UPDATE playoff_bracket SET `nextSquare` = 'r5-3' WHERE tournament_id = 346 AND playoffSquare = 'r4-5';
UPDATE playoff_bracket SET `nextSquare` = 'r5-3' WHERE tournament_id = 346 AND playoffSquare = 'r4-6';
UPDATE playoff_bracket SET `nextSquare` = 'r5-5' WHERE tournament_id = 346 AND playoffSquare = 'r4-7';
UPDATE playoff_bracket SET `nextSquare` = 'r5-5' WHERE tournament_id = 346 AND playoffSquare = 'r4-8';
UPDATE playoff_bracket SET `nextSquare` = 'r5-7' WHERE tournament_id = 346 AND playoffSquare = 'r4-9';
UPDATE playoff_bracket SET `nextSquare` = 'r5-7' WHERE tournament_id = 346 AND playoffSquare = 'r4-10';
UPDATE playoff_bracket SET `nextSquare` = 'r5-9' WHERE tournament_id = 346 AND playoffSquare = 'r4-11';
UPDATE playoff_bracket SET `nextSquare` = 'r5-9' WHERE tournament_id = 346 AND playoffSquare = 'r4-12';
UPDATE playoff_bracket SET `nextSquare` = 'r5-11' WHERE tournament_id = 346 AND playoffSquare = 'r4-13';
UPDATE playoff_bracket SET `nextSquare` = 'r5-11' WHERE tournament_id = 346 AND playoffSquare = 'r4-14';
UPDATE playoff_bracket SET `nextSquare` = 'r5-13' WHERE tournament_id = 346 AND playoffSquare = 'r4-15';
UPDATE playoff_bracket SET `nextSquare` = 'r5-13' WHERE tournament_id = 346 AND playoffSquare = 'r4-16';
UPDATE playoff_bracket SET `nextSquare` = 'r5-15' WHERE tournament_id = 346 AND playoffSquare = 'r4-17';
UPDATE playoff_bracket SET `nextSquare` = 'r5-15' WHERE tournament_id = 346 AND playoffSquare = 'r4-18';
-- r5
UPDATE playoff_bracket SET `nextSquare` = 'r6-1' WHERE tournament_id = 346 AND playoffSquare = 'r5-1';
UPDATE playoff_bracket SET `nextSquare` = 'r6-1' WHERE tournament_id = 346 AND playoffSquare = 'r5-2';
UPDATE playoff_bracket SET `nextSquare` = 'r6-1' WHERE tournament_id = 346 AND playoffSquare = 'r5-3';
UPDATE playoff_bracket SET `nextSquare` = 'r6-1' WHERE tournament_id = 346 AND playoffSquare = 'r5-4';
UPDATE playoff_bracket SET `nextSquare` = 'r6-3' WHERE tournament_id = 346 AND playoffSquare = 'r5-5';
UPDATE playoff_bracket SET `nextSquare` = 'r6-3' WHERE tournament_id = 346 AND playoffSquare = 'r5-6';
UPDATE playoff_bracket SET `nextSquare` = 'r6-3' WHERE tournament_id = 346 AND playoffSquare = 'r5-7';
UPDATE playoff_bracket SET `nextSquare` = 'r6-3' WHERE tournament_id = 346 AND playoffSquare = 'r5-8';
UPDATE playoff_bracket SET `nextSquare` = 'r6-5' WHERE tournament_id = 346 AND playoffSquare = 'r5-9';
UPDATE playoff_bracket SET `nextSquare` = 'r6-5' WHERE tournament_id = 346 AND playoffSquare = 'r5-10';
UPDATE playoff_bracket SET `nextSquare` = 'r6-5' WHERE tournament_id = 346 AND playoffSquare = 'r5-11';
UPDATE playoff_bracket SET `nextSquare` = 'r6-5' WHERE tournament_id = 346 AND playoffSquare = 'r5-12';
UPDATE playoff_bracket SET `nextSquare` = 'r6-7' WHERE tournament_id = 346 AND playoffSquare = 'r5-13';
UPDATE playoff_bracket SET `nextSquare` = 'r6-7' WHERE tournament_id = 346 AND playoffSquare = 'r5-14';
UPDATE playoff_bracket SET `nextSquare` = 'r6-7' WHERE tournament_id = 346 AND playoffSquare = 'r5-15';
UPDATE playoff_bracket SET `nextSquare` = 'r6-7' WHERE tournament_id = 346 AND playoffSquare = 'r5-16';
-- r6
UPDATE playoff_bracket SET `nextSquare` = 'r7-1' WHERE tournament_id = 346 AND playoffSquare = 'r6-1';
UPDATE playoff_bracket SET `nextSquare` = 'r7-1' WHERE tournament_id = 346 AND playoffSquare = 'r6-2';
UPDATE playoff_bracket SET `nextSquare` = 'r7-1' WHERE tournament_id = 346 AND playoffSquare = 'r6-3';
UPDATE playoff_bracket SET `nextSquare` = 'r7-1' WHERE tournament_id = 346 AND playoffSquare = 'r6-4';
UPDATE playoff_bracket SET `nextSquare` = 'r7-3' WHERE tournament_id = 346 AND playoffSquare = 'r6-5';
UPDATE playoff_bracket SET `nextSquare` = 'r7-3' WHERE tournament_id = 346 AND playoffSquare = 'r6-6';
UPDATE playoff_bracket SET `nextSquare` = 'r7-3' WHERE tournament_id = 346 AND playoffSquare = 'r6-7';
UPDATE playoff_bracket SET `nextSquare` = 'r7-3' WHERE tournament_id = 346 AND playoffSquare = 'r6-8';
-- r7
UPDATE playoff_bracket SET `nextSquare` = 'r8-1' WHERE tournament_id = 346 AND playoffSquare = 'r7-1';
UPDATE playoff_bracket SET `nextSquare` = 'r8-1' WHERE tournament_id = 346 AND playoffSquare = 'r7-2';
UPDATE playoff_bracket SET `nextSquare` = 'r8-1' WHERE tournament_id = 346 AND playoffSquare = 'r7-3';
UPDATE playoff_bracket SET `nextSquare` = 'r8-1' WHERE tournament_id = 346 AND playoffSquare = 'r7-4';

DELETE FROM playoff_bracket WHERE tournament_id = 346 AND playoffSquare = '';

-- ============================================================
-- SKIPPED CONNECTIONS (pre-existing bugs in old hardcoded data)
-- ============================================================
-- MAIN: SKIP match-Round-2-7 → match-Octave-Finals-7 (index out of range)
-- SILVER: SKIP match-silver-Round-2-13 → match-silver-Round-3-11 (index out of range)
