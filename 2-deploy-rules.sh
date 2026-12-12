#!/bin/bash
# Deploy MEZAN ERP Firestore rules to project kayan-elite via the Firebase Rules REST API.
set -u
BASE="https://raw.githubusercontent.com/mansoursayed610/mezan-erp/main"
PROJECT="kayan-elite"

echo "== fetching rules =="
OK=0
for f in firestore.new.rules 1-firestore.new.rules 2-firestore.new.rules 3-firestore.new.rules 4-firestore.new.rules 5-firestore.new.rules; do
  if curl -sfL -o /tmp/rules.txt "$BASE/$f"; then echo "got $f ($(wc -c < /tmp/rules.txt) bytes)"; OK=1; break; fi
done
if [ "$OK" = "0" ]; then echo "ERROR: rules file not found in repo"; exit 1; fi
head -c 60 /tmp/rules.txt; echo

echo "== creating ruleset =="
TOKEN=$(gcloud auth print-access-token) || { echo "ERROR: no access token"; exit 1; }
python3 -c "import json;print(json.dumps({'source':{'files':[{'name':'firestore.rules','content':open('/tmp/rules.txt').read()}]}}))" > /tmp/body.json
curl -s -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  "https://firebaserules.googleapis.com/v1/projects/$PROJECT/rulesets" -d @/tmp/body.json > /tmp/rs.json
head -c 300 /tmp/rs.json; echo
NAME=$(python3 -c "import json;print(json.load(open('/tmp/rs.json')).get('name',''))")
if [ -z "$NAME" ]; then echo "ERROR: ruleset creation failed"; exit 1; fi
echo "ruleset: $NAME"

echo "== releasing =="
curl -s -X PATCH -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  "https://firebaserules.googleapis.com/v1/projects/$PROJECT/releases/cloud.firestore" \
  -d "{\"release\":{\"name\":\"projects/$PROJECT/releases/cloud.firestore\",\"rulesetName\":\"$NAME\"}}" | head -c 400
echo
echo "== done =="
