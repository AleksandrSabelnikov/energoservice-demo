import {defineConfig} from '@playwright/test'
const baseURL=process.env.SITE_URL||'http://127.0.0.1:3137'
export default defineConfig({testDir:'tests/browser',workers:1,timeout:60000,use:{baseURL,extraHTTPHeaders:{Origin:baseURL},launchOptions:{executablePath:process.env.CHROMIUM}},reporter:[['list'],['json',{outputFile:'artifacts/e2e.json'}]]})
