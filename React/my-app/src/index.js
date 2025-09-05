// 项目入口

// 导入React必要的两个核心包
import React from 'react';
import ReactDOM from 'react-dom/client';
// 导入项目根组件
import App from './App';

// 把App根组件渲染到id为root的dom节点上，节点在../public/index.html
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <App />
);
