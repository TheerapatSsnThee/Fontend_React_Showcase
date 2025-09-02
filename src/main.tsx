import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App' // <-- แก้ไขที่นี่
import './style.css' // หรือ index.css
import { Provider } from 'react-redux'; // <-- เพิ่ม
import { store } from './store/store';   // <-- เพิ่ม

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}> {/* <-- เพิ่ม */}
      <App />
    </Provider>
  </React.StrictMode>,
)