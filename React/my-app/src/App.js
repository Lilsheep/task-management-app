import { useState, useEffect } from "react"
import axios from "axios"
import dayjs from "dayjs"
import "dayjs/locale/zh-cn"
import "./App.css"
import {
  Table,
  Button,
  Tag,
  Space,
  Tooltip,
  Modal,
  Form,
  Input,
  DatePicker,
  Radio,
  AutoComplete,
  Flex
} from "antd"
import {
  EditTwoTone,
  DeleteTwoTone,
  WarningFilled,
  SearchOutlined
} from "@ant-design/icons"

const { RangePicker } = DatePicker
const { TextArea } = Input

// 必须放在App组件外面
const EditableCell = ({
  record,
  editing,
  title,
  dataIndex,
  inputType,
  index,
  children,
  ...restProps
}) => {
  // 根据不同inputType挂载不同表单字段组件
  const inputNode = (inputType === "text") ?
    <TextArea /> : (inputType === "status-radio") ?
    <Radio.Group
      name="status-radio"
      options={[
        { value: "未启动", label: "未启动" },
        { value: "执行中", label: "执行中" },
        { value: "已完成", label: "已完成" },
      ]}
    /> : (inputType === "priority-radio") ?
    <Radio.Group
      name="priority-radio"
      options={[
        { value: "高", label: "高" },
        { value: "中", label: "中" },
        { value: "低", label: "低" },
      ]}
    /> : (inputType === "daterange") ?
    <RangePicker /> : <Input />
  return (
    <td {...restProps}>
      {editing ? (
        <Form.Item
          name={dataIndex}
          rules={[{
            // 除任务描述外其余都为必填
            required: dataIndex !== "descrip" ? true : false,
            message: "请输入" + title
          }]}
        >
          {inputNode}
        </Form.Item>
      ) : (
        children
      )}
    </td>
  )
}

// 使用json-server模拟后端数据接口
const server = axios.create({
  baseURL: "http://localhost:3004/list",
  timeout: 10000
})

// App是项目根组件（渲染逻辑：App.js -> index.js -> ../public/index.html）
const App = () => {

  const [taskList, setTaskList] = useState([]) // 任务列表
  const [rowActive, setRowActive] = useState({}) // 当前操作的行
  const [editingId, setEditingId] = useState("") // 正在编辑的任务的id
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false) // 是否展开删除任务对话框
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false) // 是否展开新建任务对话框
  const [options, setOptions] = useState([]) // 搜索框下拉菜单展示的选项
  const [run, setRun] = useState(0) //更新触发重新渲染

  useEffect(() => {
    console.log("重新渲染")
    async function getList () {
      // 请求接口数据
      const res = await server.get()
      setTaskList(res.data)       
    }
    getList()
  }, [run]) // server更新触发重新渲染

  // 创建表单实例
  const [form] = Form.useForm()

  const onEdit = (record) => {
    // originData为表格原数据
    // 其中任务周期的类型转为<RangePicker/>组件可以接受的类型dayjs[]
    const originData = {
      ...record,
      period: [dayjs(record.period[0]), dayjs(record.period[1])]
    }
    // 设置表单初始值为originData
    form.setFieldsValue({
      id: "", name: "", descrip: "", period: "", status: "", manager: "", updateTime: "", priority: "",
      ...originData
    })
    setEditingId(record.id)     
  }

  const onUpdate = async () => {
    // newData为表单新填入的值
    // 其中updateTime为点击更新按钮的时间
    const newData = await form.validateFields()
    newData.updateTime = dayjs()
    console.log("Changed data: ", newData)
    // patch局部更新，只更新提供的字段，未提供的字段保持不变
    await server.patch("/" + editingId, newData)
    setEditingId("")
    setRun(run + 1)
  }

  const onDelete = async () => {
    console.log("Deleted row: ", rowActive)
    await server.delete("/" + rowActive.id)
    setIsDeleteModalOpen(false)
    setRun(run + 1)
  }
  
  const onCreate = async (values) => {
    // 获取当前时间戳作为id
    const timestamp = dayjs().unix()
    // number转为string
    values.id = timestamp + ""
    console.log('Received values', values)
    await server.post("/", values)
    setIsCreateModalOpen(false)
    setRun(run + 1)
  }

  // value为用户输入的值
  const onSearch = (value) => {
    console.log("onSearch", value)
    if (value) {
      const filteredTasks = taskList.filter((item) =>
        item.name.indexOf(value) !== -1
      )
      const filteredOptions = filteredTasks.map((item) => {
        return {
          label: item.name,
          value: item.id
        }
      })
      setOptions(filteredOptions)
    } else {
      setOptions([])
    }
  }

  // value为选中的option的value，即onSearch函数返回的value，即任务id
  const onSelect = (value) => {
    console.log("onSelect", value)
    setTaskList(taskList.filter((item) =>
      item.id === value
    ))
    setOptions([])
  }

  const columns = [
    {
      title: "任务编号",
      dataIndex: "id",
      key: "id",
      editable: false,
      defaultSortOrder: "ascend",
      sorter: (a, b) => Number(a.id) - Number(b.id)
    },
    {
      title: "任务名称",
      dataIndex: "name",
      key: "name",
      editable: true,
      width: "15%",
      // 文本超出时显示省略号
      ellipsis: {showTitle: false},
      render: (name) => (
        // 鼠标悬停显示全文
        <Tooltip placement="topLeft" title={name}>
          {name}
        </Tooltip>
      )
    },
    {
      title: "任务描述",
      dataIndex: "descrip",
      key: "descrip",
      editable: true,
      width: "15%",
      ellipsis: {showTitle: false},
      render: (descrip) => (
        <Tooltip placement="topLeft" title={descrip}>
          {descrip}
        </Tooltip>
      )
    },
    {
      title: "负责人",
      dataIndex: "manager",
      key: "manager",
      editable: true,
      width: "8%"
    },
    {
      title: "任务状态",
      dataIndex: "status",
      key: "status",
      editable: true,
      render: (status) => (
        <Tag color={status==="执行中" ? "geekblue" : status==="未启动" ? "green" : "lightgrey"}>
          {status}
        </Tag>
      )
    },
    {
      title: "优先级",
      dataIndex: "priority",
      key: "priority",
      editable: true,
      render: (priority) => (
        <Tag color={priority==="高" ? "red" : priority==="中" ? "gold" : "green"}>
          {priority}
        </Tag>
      )
    },
    {
      title: "任务周期",
      dataIndex: "period",
      key: "period",
      editable: true,
      width: "15%",
      render: (period) => (
        // dayjs对象转为string
        dayjs(period[0]).format("YYYY-MM-DD") +
        "\xa0\xa0 - \xa0\xa0" +
        dayjs(period[1]).format("YYYY-MM-DD")
      )
    },
    {
      title: "更新时间",
      dataIndex: "updateTime",
      key: "updateTime",
      editable: false,
      width: "15%",
      sorter: (a, b) => dayjs(a.updateTime).unix() - dayjs(b.updateTime).unix(),
      render: (updateTime) => dayjs(updateTime).format("YYYY-MM-DD \xa0 HH:mm:ss")
    },
    {
      dataIndex: "operation",
      key: "operation",
      render: (_, record) => (
        // onEdit()设置editingId为当前行的id，其余时间editingId为空
        // 效果：只在点击[编辑]后显示[保存]和[取消]按钮
        (record.id === editingId) ? (
          <Space direction="vertical">
            <Button type="primary" size="small" onClick={onUpdate}>
              更新
            </Button>
            <Button size="small" onClick={() => setEditingId("")}>
              取消
            </Button>
          </Space>
        ) : (
          // onMouseEnter()设置rowActive为当前鼠标停留的行
          // 效果：只在鼠标停留的行显示[编辑]和[删除]图标
          (record.id === rowActive.id) && (
            <Space size="middle">
              <Tooltip title="编辑">
                <EditTwoTone onClick={() => onEdit(record)}/>
              </Tooltip>
              <Tooltip title="删除">
                <DeleteTwoTone onClick={() => setIsDeleteModalOpen(true)}/>
              </Tooltip>
            </Space>
          )
        )
      )
    }
  ]

  // 参照EditableCell进行理解
  const editableColumns = columns.map((col) => {
    // 可编辑的column变为表单，其余column不变
    return col.editable ? ({
      ...col,
      onCell: (record) => ({
        record,
        // 当前在正在编辑的行editing为true，其余行editing为false
        editing: record.id === editingId,
        title: col.title,
        dataIndex: col.dataIndex,
        inputType: (col.dataIndex === "descrip") ?
          "text" : (col.dataIndex === "status") ?
          "status-radio" : (col.dataIndex === "priority") ?
          "priority-radio" : (col.dataIndex === "period") ?
          "daterange" : "input"
      })
    }) : (
      col
    )
  })

  return (
    <div className="App">
      <Space direction="vertical" size="large" style={{display: "flex"}}>
        <Flex style={{ marginTop: "20px" }} justify="space-between">
          {/* 新建任务按钮 */}
          <Button type="primary" size="large" onClick={() => setIsCreateModalOpen(true)}>
            新建任务
          </Button>

          {/* 搜索框 */}
          <div className="searchBar">
            <SearchOutlined />
            <AutoComplete
              style={{ width: 300 }}
              variant="borderless"
              placeholder="搜索任务名称"
              options={options}
              onSearch={onSearch}
              onSelect={onSelect}
              allowClear
              onClear={() => setRun(run + 1)}
            >
            </AutoComplete>
          </div>
        </Flex>

        {/* 任务表格 */}
        <Form form={form} component={false}>
          <Table
            dataSource={taskList}
            columns={editableColumns}
            pagination={{ position: ["none", "bottomCenter"] }}
            components={{
              body: { cell: EditableCell }
            }}
            onRow={(record) => {
              return {
                onMouseEnter: (event) => {
                  setRowActive(record)
                }
              }
            }}
          />
        </Form>
      </Space>

      {/* 删除任务对话框 */}
      <Modal
        open={isDeleteModalOpen}
        title={
          <Space size="middle">
            <WarningFilled />
            <span>确定删除任务？</span>
          </Space>
        }
        okText="确定"
        cancelText="取消"
        onOk={onDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
        destroyOnHidden
      >
        <span style={{ marginLeft: 33 }}>删除后任务不可恢复</span>
      </Modal>

      {/* 新建任务对话框 */}
      <Modal
        open={isCreateModalOpen}
        title="新建任务"
        okText="提交"
        cancelText="取消"
        okButtonProps={{ autoFocus: true, htmlType: "submit" }}
        onCancel={() => setIsCreateModalOpen(false)}
        destroyOnHidden
        modalRender={dom => (
          <Form
            layout="horizontal"
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 18 }}
            initialValues={{
              status: "未启动",
              priority: "低",
              updateTime: dayjs()
            }}
            onFinish={(values) => onCreate(values)}
            clearOnDestroy
          >
            {dom}
          </Form>
        )}
      >
        <Form.Item
          name="name"
          label="任务名称"
          rules={[{ required: true, message: "请输入任务名称" }]}
        >
          <Input />
        </Form.Item>
        <Form.Item name="descrip" label="任务描述">
          <TextArea rows={4} />
        </Form.Item>
        <Form.Item
          name="manager"
          label="负责人"
          rules={[{ required: true, message: "请输入负责人" }]}
        >
          <Input />
        </Form.Item>
        <Form.Item name="status" label="任务状态">
          <Radio.Group
            name="status-radio"
            options={[
              { value: "未启动", label: "未启动" },
              { value: "执行中", label: "执行中" },
              { value: "已完成", label: "已完成" },
            ]}
          />
        </Form.Item>
        <Form.Item name="priority" label="优先级">
          <Radio.Group
            name="priority-radio"
            options={[
              { value: "高", label: "高" },
              { value: "中", label: "中" },
              { value: "低", label: "低" },
            ]}
          />
        </Form.Item>
        <Form.Item
          name="period"
          label="任务周期"
          rules={[{ required: true, message: "请输入任务周期" }]}
        >
          <RangePicker />
        </Form.Item>
        <Form.Item name="updateTime" label="更新时间">
          <DatePicker disabled />
        </Form.Item>
      </Modal>
    </div>
  )
}

export default App
