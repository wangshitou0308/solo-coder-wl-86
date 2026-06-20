## 1. 架构设计

```mermaid
graph TB
    "前端 React App" --> "Zustand 状态管理"
    "Zustand 状态管理" --> "LocalStorage 持久化"
    "前端 React App" --> "路由 React Router"
    "前端 React App" --> "PDF导出 jsPDF"
    "前端 React App" --> "图表 Recharts"
    "前端 React App" --> "图标 Lucide React"
```

纯前端应用，使用 LocalStorage 进行数据持久化，无需后端服务。

## 2. 技术说明
- 前端：React@18 + TypeScript + Tailwind CSS@3 + Vite
- 初始化工具：vite-init
- 后端：无（纯前端应用）
- 数据库：LocalStorage（浏览器本地存储）
- 状态管理：Zustand（含 persist 中间件实现本地持久化）
- 图表：Recharts
- PDF导出：jsPDF + jspdf-autotable
- 图标：lucide-react

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 衣橱总览页，展示所有衣物卡片网格 |
| /clothing/add | 添加新衣物页面 |
| /clothing/:id | 衣物详情页，展示护理卡片与事故记录 |
| /clothing/:id/edit | 编辑衣物页面 |
| /wash-filter | 洗涤筛选页，按洗涤方式/颜色/面料分类 |
| /symbols | ISO洗涤符号图鉴页 |
| /incidents | 护理事故记录列表页 |
| /incidents/add | 添加护理事故页面 |
| /dashboard | 数据看板页 |

## 4. API定义
无后端API，所有数据通过 Zustand Store + LocalStorage 在前端本地管理。

## 5. 服务器架构图
不适用（纯前端应用）

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "Clothing" {
        string id PK
        string name
        string category
        string fabricComposition
        string purchaseDate
        string storageLocation
        string clothingPhoto
        string labelPhoto
        object washCare
        string createdAt
        string updatedAt
    }
    "WashCare" {
        number maxWashTemp
        boolean machineWashable
        string bleachType
        string dryingMethod
        number dryingTemp
        number maxIronTemp
        string dryCleanSolvent
    }
    "Incident" {
        string id PK
        string clothingId FK
        string incidentType
        string date
        string description
        string causeAnalysis
        string wrongOperation
        string createdAt
    }
    "Clothing" ||--o| "WashCare" : "has"
    "Clothing" ||--o{ "Incident" : "has"
```

### 6.2 数据定义语言

```typescript
interface WashCare {
  maxWashTemp: number;
  machineWashable: boolean;
  bleachType: 'allowed' | 'nonChlorine' | 'notAllowed';
  dryingMethod: 'tumbleDry' | 'lineDry' | 'flatDry' | 'dripDry';
  dryingTemp: number;
  maxIronTemp: number;
  dryCleanSolvent: 'any' | 'petroleumOnly' | 'notAllowed';
}

interface Clothing {
  id: string;
  name: string;
  category: 'top' | 'bottom' | 'outerwear' | 'dress' | 'underwear' | 'accessory';
  fabricComposition: string;
  purchaseDate: string;
  storageLocation: string;
  clothingPhoto: string;
  labelPhoto: string;
  washCare: WashCare;
  createdAt: string;
  updatedAt: string;
}

type IncidentType = 'shrinkage' | 'colorBleed' | 'pilling' | 'deformation' | 'fading' | 'other';

interface Incident {
  id: string;
  clothingId: string;
  incidentType: IncidentType;
  date: string;
  description: string;
  causeAnalysis: string;
  wrongOperation: string;
  createdAt: string;
}
```
