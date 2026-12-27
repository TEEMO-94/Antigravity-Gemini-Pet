'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('petAPI', {
  getState: () => ipcRenderer.invoke('pet:get-state'),
  refreshNow: () => ipcRenderer.invoke('pet:refresh-now'),
  saveSettings: patch => ipcRenderer.invoke('pet:save-settings', patch),
  saveUiPref: patch => ipcRenderer.send('pet:save-ui-pref', patch),
  calibrate: payload => ipcRenderer.invoke('pet:calibrate', payload),
  ocrSync: opts => ipcRenderer.invoke('pet:ocr-sync', opts),
  agySync: () => ipcRenderer.invoke('pet:agy-sync'),
  setShape: rects => ipcRenderer.send('pet:set-shape', rects),
  savePetPos: pos => ipcRenderer.send('pet:save-pet-pos', pos),
  quit: () => ipcRenderer.send('pet:quit'),
  onState: cb => ipcRenderer.on('pet:state', (_e, data) => cb(data)),
  onHookEvent: cb => ipcRenderer.on('pet:hook-event', (_e, ev) => cb(ev)),
  onOcrSynced: cb => ipcRenderer.on('pet:ocr-synced', (_e, res) => cb(res)),
  onTogglePanel: cb => ipcRenderer.on('pet:toggle-panel', () => cb()),
  onTestSound: cb => ipcRenderer.on('pet:test-sound', () => cb()),
  onResetPosCmd: cb => ipcRenderer.on('pet:reset-pos-cmd', () => cb())
});
