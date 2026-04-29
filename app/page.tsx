"use client"

import { useMemo, useState, useRef, useCallback, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ChevronLeft, ChevronRight, Send } from "lucide-react"
import dynamic from "next/dynamic"

const RouteMapDisplay = dynamic(
  () => import("@/components/route-map-display").then((mod) => mod.RouteMapDisplay),
  { ssr: false }
)

type Stage = "idle" | "planning" | "routeReady" | "insightsLoading" | "done"

type Customer = {
  id: string
  name: string
  industry: string
  credit: number
  tag: string
  rating: string
  area: string
  lat: number
  lng: number
}

const visitorCustomers: Customer[] = [
  {
    id: "v1",
    name: "华晟精密制造",
    industry: "智能制造",
    credit: 1200,
    tag: "设备更新",
    rating: "A",
    area: "浦东张江",
    lat: 31.205,
    lng: 121.595,
  },
  {
    id: "v2",
    name: "明越医疗器械",
    industry: "医疗健康",
    credit: 900,
    tag: "高成长",
    rating: "A-",
    area: "徐汇漕河泾",
    lat: 31.168,
    lng: 121.398,
  },
  {
    id: "v3",
    name: "云启供应链科技",
    industry: "现代物流",
    credit: 760,
    tag: "供应链金融",
    rating: "BBB+",
    area: "闵行虹桥",
    lat: 31.195,
    lng: 121.326,
  },
  {
    id: "v4",
    name: "澜策新能源材料",
    industry: "新能源",
    credit: 1500,
    tag: "专精特新",
    rating: "AA-",
    area: "嘉定安亭",
    lat: 31.285,
    lng: 121.155,
  },
  {
    id: "v5",
    name: "辰跃消费品牌",
    industry: "新消费",
    credit: 500,
    tag: "品牌扩张",
    rating: "BBB",
    area: "静安南京西路",
    lat: 31.228,
    lng: 121.455,
  },
  {
    id: "v6",
    name: "远拓工业软件",
    industry: "企业服务",
    credit: 680,
    tag: "数字化转型",
    rating: "A-",
    area: "杨浦五角场",
    lat: 31.293,
    lng: 121.514,
  },
]

const nearbyCustomers: Customer[] = [
  {
    id: "n1",
    name: "博源自动化科技",
    industry: "智能制造",
    credit: 620,
    tag: "设备升级",
    rating: "BBB+",
    area: "浦东金桥",
    lat: 31.265,
    lng: 121.605,
  },
  {
    id: "n2",
    name: "至衡冷链物流",
    industry: "现代物流",
    credit: 540,
    tag: "供应链协同",
    rating: "BBB",
    area: "闵行七宝",
    lat: 31.154,
    lng: 121.348,
  },
  {
    id: "n3",
    name: "曜川生物技术",
    industry: "医疗健康",
    credit: 880,
    tag: "研发投入",
    rating: "A-",
    area: "徐汇枫林",
    lat: 31.178,
    lng: 121.443,
  },
]

const topTabs = [
  "拓客营销",
  "访客规划",
  "资料作业",
  "流程推进",
  "运营",
  "风控尽调",
]

function formatCredit(value: number) {
  return `${value} 万`
}

function getIndustryPortrait(industry: string) {
  const dict: Record<
    string,
    { role: string; focus: string; style: string; opportunity: string }
  > = {
    智能制造: {
      role: "制造型企业负责人 / 财务负责人",
      focus: "设备更新、订单稳定性、产能扩张",
      style: "偏结果导向，关注审批效率和授信落地节奏",
      opportunity: "可切入设备融资、流贷续作、票据结算协同",
    },
    医疗健康: {
      role: "创始人 / 运营负责人",
      focus: "研发投入、回款周期、上下游渠道稳定性",
      style: "注重专业度与风险提示，偏谨慎型沟通",
      opportunity: "可切入研发贷、知识产权质押、现金流管理",
    },
    现代物流: {
      role: "总经理 / 供应链负责人",
      focus: "车队周转、仓配协同、账期管理",
      style: "偏效率优先，关注到账速度和额度灵活性",
      opportunity: "可切入供应链金融、保理、结算归集",
    },
    新能源: {
      role: "董事长 / 战略负责人",
      focus: "扩产节奏、政策支持、原材料波动",
      style: "重视长期合作与授信稳定性",
      opportunity: "可切入项目贷款、绿色金融、设备采购融资",
    },
    新消费: {
      role: "品牌创始人 / 市场负责人",
      focus: "渠道扩张、库存周转、营销投放回收",
      style: "沟通节奏快，偏场景化表达",
      opportunity: "可切入经营贷、收单、会员资金沉淀运营",
    },
    企业服务: {
      role: "CEO / 财务总监",
      focus: "合同回款、SaaS续费率、团队扩张",
      style: "更关注产品化和长期价值",
      opportunity: "可切入信用贷、现金管理、员工福利场景",
    },
  }

  return (
    dict[industry] || {
      role: "企业管理层",
      focus: "经营稳定性、现金流、融资效率",
      style: "理性务实，关注合作价值",
      opportunity: "可切入综合授信与结算服务",
    }
  )
}

const PAGE_SIZE = 10

export default function Page() {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [addedRecommendedIds, setAddedRecommendedIds] = useState<string[]>([])
  const [plannedIds, setPlannedIds] = useState<string[]>([])
  const [stage, setStage] = useState<Stage>("idle")
  const [routeVersion, setRouteVersion] = useState(1)
  const [visitorPage, setVisitorPage] = useState(0)
  const [chatInput, setChatInput] = useState("")
  const [viewMode, setViewMode] = useState<"map" | "list">("map")
  const [leftWidth, setLeftWidth] = useState<number | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const selectedVisitors = useMemo(
    () => visitorCustomers.filter((item) => selectedIds.includes(item.id)),
    [selectedIds]
  )

  const plannedCustomers = useMemo(() => {
    const all = [...visitorCustomers, ...nearbyCustomers]
    return all.filter((item) => plannedIds.includes(item.id))
  }, [plannedIds])

  const routeTitle = useMemo(() => {
    const titles = ["效率优先路线", "商圈覆盖优先路线", "高价值优先路线"]
    return titles[(routeVersion - 1) % titles.length]
  }, [routeVersion])

  const routeDistance = useMemo(() => {
    if (plannedCustomers.length === 0) return 0
    return Number((6.8 + plannedCustomers.length * 3.4 + routeVersion * 0.6).toFixed(1))
  }, [plannedCustomers, routeVersion])

  const routeDuration = useMemo(() => {
    if (plannedCustomers.length === 0) return 0
    return Number((1.2 + plannedCustomers.length * 0.7).toFixed(1))
  }, [plannedCustomers])

  const paginatedVisitors = useMemo(() => {
    const start = visitorPage * PAGE_SIZE
    return visitorCustomers.slice(start, start + PAGE_SIZE)
  }, [visitorPage])

  const totalPages = Math.ceil(visitorCustomers.length / PAGE_SIZE)

  const userPortraits = useMemo(() => {
    return plannedCustomers.map((customer) => {
      const portrait = getIndustryPortrait(customer.industry)
      return {
        name: customer.name,
        area: customer.area,
        role: portrait.role,
        focus: portrait.focus,
        style: portrait.style,
        opportunity: portrait.opportunity,
      }
    })
  }, [plannedCustomers])

  const iceBreakers = useMemo(() => {
    return plannedCustomers.slice(0, 5).map((customer, index) => {
      return `话题 ${index + 1}：可以从「${customer.area}商圈近期经营变化」切入，再自然延展到「${customer.tag}」相关资金需求，结合 ${customer.industry} 行业的经营节奏，询问是否有阶段性授信优化或结算协同需求。`
    })
  }, [plannedCustomers])

  function resetPlanningFlow() {
    setAddedRecommendedIds([])
    setPlannedIds([])
    setStage("idle")
    setRouteVersion(1)
  }

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percentage = (x / rect.width) * 100
    // Clamp between 40% and 85%
    setLeftWidth(Math.min(85, Math.max(40, percentage)))
  }, [])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove)
      window.addEventListener("mouseup", handleMouseUp)
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isDragging, handleMouseMove, handleMouseUp])

  function toggleVisitor(id: string) {
    setSelectedIds((prev) => {
      const exists = prev.includes(id)
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id]
      return next
    })
    resetPlanningFlow()
  }

  function toggleRecommended(id: string) {
    setAddedRecommendedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id)
      }
      return [...prev, id]
    })
  }

  function startPlanning() {
    if (selectedIds.length === 0) return
    setAddedRecommendedIds([])
    setPlannedIds([...selectedIds])
    setStage("planning")

    window.setTimeout(() => {
      setStage("routeReady")
    }, 1500)
  }

  function refreshRoutePlan() {
    if (selectedIds.length === 0) return
    setPlannedIds([...selectedIds, ...addedRecommendedIds])
    setRouteVersion((prev) => prev + 1)
    setStage("planning")

    window.setTimeout(() => {
      setStage("routeReady")
    }, 1200)
  }

  function confirmRoute() {
    if (plannedIds.length === 0) return
    setStage("insightsLoading")

    window.setTimeout(() => {
      setStage("done")
    }, 1500)
  }

  const routeResultCard = (stage === "routeReady" || stage === "insightsLoading" || stage === "done") && plannedCustomers.length > 0 ? (
    <div className="flex justify-start">
      <div className="w-full min-w-0 rounded-2xl rounded-tl-md bg-white px-4 pb-4 pt-3 shadow-sm ring-1 ring-slate-200">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900">
              AI 助手 · 路线规划结果
            </div>
            <p className="mt-1 text-sm text-slate-500">
              已根据已选客户生成首版规划，可补充推荐客户后刷新路线。
            </p>
          </div>
          <Badge variant="secondary" className="shrink-0">{routeTitle}</Badge>
        </div>

        <RouteMapDisplay
          customers={plannedCustomers}
          routeTitle={routeTitle}
          routeDistance={routeDistance}
          routeDuration={routeDuration}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        <div className="mt-4 w-full rounded-2xl border bg-white p-4">
          <div className="mb-3">
            <h3 className="font-semibold">推荐新增客户</h3>
            <p className="mt-1 text-sm text-slate-500">
              根据已选客户商圈与标签相似性筛选，供手动添加后刷新路线。
            </p>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2">
            {nearbyCustomers.map((item) => {
              const active = addedRecommendedIds.includes(item.id)
              return (
                <div
                  key={item.id}
                  className={`flex min-w-[260px] max-w-[260px] shrink-0 flex-col rounded-xl border p-3 transition-colors ${
                    active
                      ? "border-sky-200 bg-sky-50"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="font-medium">{item.name}</div>
                  <div className="mt-1 text-sm text-slate-500">
                    {item.industry} · {item.area}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge variant="secondary">{item.tag}</Badge>
                    <Badge variant="outline">
                      授信 {formatCredit(item.credit)}
                    </Badge>
                    <Badge variant="outline">
                      评级 {item.rating}
                    </Badge>
                  </div>
                  <div className="mt-3">
                    <Button
                      size="sm"
                      variant={active ? "secondary" : "outline"}
                      onClick={() => toggleRecommended(item.id)}
                      className="w-full"
                    >
                      {active ? "已添加" : "添加"}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>

          <Separator className="my-4" />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
              已加入候选路线：
              <span className="ml-1 font-medium text-slate-900">
                {addedRecommendedIds.length} 家
              </span>
            </div>

            {stage === "routeReady" && (
              <div className="flex flex-wrap gap-3">
                <Button onClick={refreshRoutePlan}>刷新地图规划</Button>
                <Button variant="outline" onClick={confirmRoute}>
                  确认路线并生成辅助资料
                </Button>
              </div>
            )}
            {stage === "insightsLoading" && (
              <div className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
                AI 正在基于最终路线生成用户画像列表和推荐破冰话题…
              </div>
            )}
            {stage === "done" && (
              <Badge variant="outline" className="text-sky-600 border-sky-300 bg-sky-50">路线已确认</Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  ) : null

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-[1600px] px-6 py-6">
        <div className="mb-6 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Badge variant="secondary">交互 Demo</Badge>
            <Badge variant="outline">访客 AI 规划</Badge>
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">访客 AI 规划功能界面</h1>
            <p className="mt-2 text-sm text-slate-600">
              面向客户经理的 web 端交互原型。左侧完成访客名单选择与业务操作，右侧展示 AI
              对话式规划、推荐客户补充、路线确认与访客辅助资料生成全过程。
            </p>
          </div>
        </div>

        <div
          ref={containerRef}
          className="flex gap-2"
          style={{ userSelect: isDragging ? "none" : undefined }}
        >
          <section
            className="min-w-0"
            style={{
              width: leftWidth ? `${leftWidth}%` : "calc(100% - 540px)",
              flexShrink: 0,
            }}
          >
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">业务功能区</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <Tabs value="visitor-plan" className="w-full">
                  <TabsList className="grid w-full grid-cols-6">{topTabs.map((tab) => (
                      <TabsTrigger
                        key={tab}
                        value={tab === "访客规划" ? "visitor-plan" : `disabled-${tab}`}
                        disabled={tab !== "访客规划"}
                        className="text-xs"
                      >
                        {tab}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  <TabsContent value="visitor-plan" className="mt-5 space-y-4">
                    <div className="rounded-xl border bg-white p-4">
                      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <h2 className="font-semibold">访客名单</h2>
                          <p className="text-sm text-slate-500">
                            多选客户后发起 AI 规划，生成路线与辅助拜访资料。
                          </p>
                        </div>

                        {selectedIds.length > 0 ? (
                          <div className="flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 px-3 py-2">
                            <Badge>{`已选择 ${selectedIds.length} 位客户`}</Badge>
                            <Button onClick={startPlanning}>智能访客规划</Button>
                            <Button variant="outline" onClick={() => setSelectedIds([])}>
                              清空选择
                            </Button>
                          </div>
                        ) : (
                          <div className="text-sm text-slate-500">
                            请先在下方勾选需要拜访的客户
                          </div>
                        )}
                      </div>

                      <div className="mt-4 overflow-hidden rounded-xl border">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-slate-50">
                              <TableHead className="w-[56px]">选择</TableHead>
                              <TableHead>客户名称</TableHead>
                              <TableHead>行业类型</TableHead>
                              <TableHead>授信金额</TableHead>
                              <TableHead>命中标签类型</TableHead>
                              <TableHead>企业评级</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {paginatedVisitors.map((item) => {
                              const checked = selectedIds.includes(item.id)

                              return (
                                <TableRow
                                  key={item.id}
                                  className={`cursor-pointer transition-colors ${
                                    checked ? "bg-sky-50/80" : "bg-white"
                                  }`}
                                  onClick={() => toggleVisitor(item.id)}
                                >
                                  <TableCell
                                    onClick={(e) => e.stopPropagation()}
                                    className="align-middle"
                                  >
                                    <Checkbox
                                      checked={checked}
                                      onCheckedChange={() => toggleVisitor(item.id)}
                                    />
                                  </TableCell>
                                  <TableCell className="font-medium">{item.name}</TableCell>
                                  <TableCell>{item.industry}</TableCell>
                                  <TableCell>{formatCredit(item.credit)}</TableCell>
                                  <TableCell>
                                    <Badge variant="secondary">{item.tag}</Badge>
                                  </TableCell>
                                  <TableCell>{item.rating}</TableCell>
                                </TableRow>
                              )
                            })}
                            
                          </TableBody>
                        </Table>

                        {totalPages > 1 && (
                          <div className="flex items-center justify-between border-t bg-slate-50 px-4 py-3">
                            
                            <div className="text-sm text-slate-500">
                              共 {visitorCustomers.length} 位客户
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={visitorPage === 0}
                                onClick={() => setVisitorPage((p) => Math.max(0, p - 1))}
                              >
                                <ChevronLeft className="h-4 w-4" />
                              </Button>
                              <span className="text-sm text-slate-600">
                                {visitorPage + 1} / {totalPages}
                              </span>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={visitorPage >= totalPages - 1}
                                onClick={() => setVisitorPage((p) => Math.min(totalPages - 1, p + 1))}
                              >
                                <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </section>

          {/* 可拖拽分隔条 */}
          <div
            className="relative flex shrink-0 cursor-col-resize items-center justify-center"
            style={{ width: "16px" }}
            onMouseDown={handleMouseDown}
          >
            <div className="h-full w-px bg-slate-300 transition-colors hover:bg-sky-400" />
            <div
              className={`absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 ${
                isDragging ? "bg-sky-400/30" : ""
              }`}
            />
          </div>

          <aside
            className="min-w-0"
            style={{
              width: leftWidth ? `${100 - leftWidth}%` : "540px",
              flexShrink: 0,
            }}
          >
            <Card className="border-0 shadow-sm">
              <CardHeader className="border-b pb-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">AI 对话框</CardTitle>
                    <p className="mt-1 text-sm text-slate-500">
                      默认展示 AI 规划过程、推荐客户补充和拜访辅助资料。
                    </p>
                  </div>
                  <Badge variant="outline">访客规划助手</Badge>
                </div>
              </CardHeader>

              <CardContent className="flex h-[calc(100vh-220px)] flex-col p-0">
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <div className="w-full min-w-0 space-y-4 p-4">
                    <div className="flex justify-start">
                      <div className="max-w-full rounded-2xl rounded-tl-md bg-white p-4 shadow-sm ring-1 ring-slate-200">
                        <div className="mb-2 text-sm font-semibold text-slate-900">
                          AI 助手
                        </div>
                        <p className="text-sm leading-7 text-slate-600">
                          你好，我可以根据你选择的访客名单，自动完成路线规划、商圈相似客户补充推荐，并在确认路线后生成用户画像和推荐破冰话题。
                        </p>
                        <div className="mt-3 grid gap-2 text-xs text-slate-500">
                          <div>1. 左侧多选客户名单</div>
                          <div>2. 点击「智能访客规划」</div>
                          <div>3. 查看路线与推荐客户</div>
                          <div>4. 确认路线后生成拜访辅助资料</div>
                        </div>
                      </div>
                    </div>

                    {selectedVisitors.length > 0 && (
                      <div className="flex justify-end">
                        <div className="max-w-full rounded-2xl rounded-tr-md bg-slate-900 p-4 text-white">
                          <div className="mb-2 text-sm font-semibold">客户经理</div>
                          <p className="text-sm leading-7 text-slate-200">
                            已选择 {selectedVisitors.length} 位客户，准备发起访客 AI 规划。
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {selectedVisitors.map((item) => (
                              <Badge
                                key={item.id}
                                className="bg-white/10 text-white hover:bg-white/10"
                              >
                                {item.name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {stage === "planning" && (
                      <div className="flex justify-start">
                        <div className="max-w-full rounded-2xl rounded-tl-md bg-sky-50 p-4 shadow-sm ring-1 ring-sky-100">
                          <div className="mb-2 text-sm font-semibold text-sky-900">
                            AI 助手
                          </div>
                          <p className="text-sm leading-7 text-sky-950/80">
                            正在综合客户位置、商圈分布、行业标签与预计拜访效率，生成最优访客路线，请稍候…
                          </p>
                        </div>
                      </div>
                    )}

                    {routeResultCard}

                    {stage === "done" && (
                      <>
                        <div className="flex justify-end">
                          <div className="max-w-full rounded-2xl rounded-tr-md bg-slate-900 p-4 text-white">
                            <div className="mb-2 text-sm font-semibold">客户经理</div>
                            <p className="text-sm leading-7 text-slate-200">
                              已确认路线，请输出拜访辅助资料，便于我准备本次访客沟通。
                            </p>
                          </div>
                        </div>

                        <div className="flex justify-start">
                          <div className="w-full min-w-0 rounded-2xl rounded-tl-md bg-white p-4 shadow-sm ring-1 ring-slate-200">
                            <div className="mb-3 text-sm font-semibold text-slate-900">
                              AI 助手 · 访客辅助资料
                            </div>

                            <div className="space-y-5">
                              <div className="rounded-2xl border bg-slate-50 p-4">
                                <h3 className="mb-3 font-semibold">用户画像列表</h3>
                                <div className="grid gap-3">
                                  {userPortraits.map((item) => (
                                    <div
                                      key={item.name}
                                      className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
                                    >
                                      <div className="flex flex-wrap items-center gap-2">
                                        <div className="font-medium">{item.name}</div>
                                        <Badge variant="outline">{item.area}</Badge>
                                      </div>
                                      <div className="mt-3 grid gap-2 text-sm text-slate-600">
                                        <div>
                                          <span className="font-medium text-slate-900">
                                            角色画像：
                                          </span>
                                          {item.role}
                                        </div>
                                        <div>
                                          <span className="font-medium text-slate-900">
                                            核心关注：
                                          </span>
                                          {item.focus}
                                        </div>
                                        <div>
                                          <span className="font-medium text-slate-900">
                                            沟通风格：
                                          </span>
                                          {item.style}
                                        </div>
                                        <div>
                                          <span className="font-medium text-slate-900">
                                            可切入机会：
                                          </span>
                                          {item.opportunity}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className="rounded-2xl border bg-slate-50 p-4">
                                <h3 className="mb-3 font-semibold">推荐破冰话题</h3>
                                <div className="space-y-3">
                                  {iceBreakers.map((item, index) => (
                                    <div
                                      key={index}
                                      className="rounded-xl bg-white p-4 text-sm leading-7 text-slate-700 shadow-sm ring-1 ring-slate-200"
                                    >
                                      {item}
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-3">
                                <Button onClick={startPlanning}>重新规划</Button>
                                <Button variant="outline" onClick={resetPlanningFlow}>
                                  重置整个 Demo
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    <div ref={chatEndRef} />
                  </div>
                </div>

                {/* 底部文字输入框 */}
                <div className="border-t bg-white p-3">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (chatInput.trim()) {
                        setChatInput("")
                      }
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="输入消息..."
                      className="flex h-10 w-full rounded-lg border border-input bg-slate-50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    />
                    <Button
                      type="submit"
                      size="icon"
                      disabled={!chatInput.trim()}
                      className="shrink-0"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </main>
  )
}