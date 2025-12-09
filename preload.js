const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
    sendMessage: (message) => ipcRenderer.send('message', message),
    db: {
        getTransactions: () => ipcRenderer.invoke('db:getTransactions'),
        addTransaction: (tx) => ipcRenderer.invoke('db:addTransaction', tx),
        getRules: () => ipcRenderer.invoke('db:getRules'),
        addRule: (rule) => ipcRenderer.invoke('db:addRule', rule),
        removeRule: (id) => ipcRenderer.invoke('db:removeRule', id)
    }
})
