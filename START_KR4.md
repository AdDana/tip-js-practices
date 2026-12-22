Скриншот 1 — PATCH в практике 10

```powershell
cd practice-10
npm ci
npm test
npm start
```

Откройте **второй терминал** в корне `tip-js-practices`, затем:

```powershell
cd practice-10
Clear-Host
curl.exe -i -X PATCH "http://127.0.0.1:5505/api/tasks/4" -H "Content-Type: application/json" --data-binary "@examples/kr4-patch.json"
```


```powershell
cd ..
```


Скриншот 3 — построитель запросов практики 12

Из корня:

```powershell
cd practice-12
npm ci
Clear-Host
npm run demo:kr4:query
```

Скриншот 4 — сохранение в PostgreSQL, практика 12

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

```powershell
npm run db:prepare
```

```powershell
Clear-Host
npm run test:kr4:db
```

