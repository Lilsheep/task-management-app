// 项目入口

// 导入React必要的两个核心包
import React from "react"
import ReactDOM from "react-dom/client"
// 导入项目根组件
import App from "./App"
// 导入全局配置
import { ConfigProvider } from "antd"
// 导入中文语言
import locale from "antd/locale/zh_CN"

// 把App根组件渲染到id为root的dom节点上，节点在../public/index.html
const root = ReactDOM.createRoot(document.getElementById("root"))
root.render(
    // 设置全局语言为中文
    <ConfigProvider locale={locale}>
        <App />
    </ConfigProvider>
)
