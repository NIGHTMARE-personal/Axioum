import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');
const BLUEPRINT_PATH = path.resolve(process.cwd(), 'firebase-blueprint.json');

test('firestore.rules covers every collection declared in firebase-blueprint.json', () => {
  const blueprint = JSON.parse(fs.readFileSync(BLUEPRINT_PATH, 'utf8')) as {
    firestore: Record<string, unknown>;
  };
  const rules = fs.readFileSync(RULES_PATH, 'utf8');

  assert.match(rules, /rules_version\s*=\s*'2'/);
  assert.match(rules, /match\s+\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;/);

  const requiredMatches = [
    'match /users/{userId}',
    'match /lessonProgress/{lessonId}',
    'match /dailyCompletions/{challengeId}',
    'match /activityLog/{entryId}',
  ];

  for (const snippet of requiredMatches) {
    assert.ok(rules.includes(snippet), `Missing security rule block: ${snippet}`);
  }

  assert.equal(Object.keys(blueprint.firestore).length, 4);
});

test('firestore.rules enforces all Eight Pillars and Dirty Dozen guards', () => {
  const rules = fs.readFileSync(RULES_PATH, 'utf8');

  // Pillar 1: Master Gate parent check for subcollections
  assert.match(rules, /exists\(\/databases\/\$\(database\)\/documents\/users\/\$\(userId\)\)/);

  // Pillar 2: Standalone validation blueprints invoked on create and update
  assert.match(rules, /function\s+isValidUserProfile\(data\)/);
  assert.match(rules, /function\s+isValidLessonProgress\(data\)/);
  assert.match(rules, /function\s+isValidDailyCompletion\(data\)/);
  assert.match(rules, /function\s+isValidActivityEntry\(data\)/);

  // Pillar 3: Path variable ID hardening + mandatory string size checks
  assert.match(rules, /function\s+isValidId\(id\)/);
  assert.match(rules, /data\.displayName\.size\(\)\s*<=\s*80/);
  assert.match(rules, /data\.title\.size\(\)\s*<=\s*120/);

  // Pillar 4 & 5: Action-based affectedKeys().hasOnly() + strict allowlist
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(/);
  assert.match(rules, /data\.dailyGoalXp\s+in\s+\[50,\s*100,\s*150,\s*200\]/);

  // Pillar 6: Verified user mandate and zero blanket reads
  assert.match(rules, /request\.auth\.token\.email_verified\s*==\s*true/);
  assert.doesNotMatch(rules, /allow\s+read:\s*if\s+isSignedIn\(\);/);
  assert.doesNotMatch(rules, /allow\s+list:\s*if\s+isSignedIn\(\);/);

  // Pillar 7 & 8: Temporal integrity (request.time), terminal locking, and secure list rules
  assert.match(rules, /incoming\(\)\.createdAt\s*==\s*request\.time/);
  assert.match(rules, /incoming\(\)\.updatedAt\s*==\s*request\.time/);
  assert.match(rules, /resource\.data\.userId\s*==\s*request\.auth\.uid/);
});
