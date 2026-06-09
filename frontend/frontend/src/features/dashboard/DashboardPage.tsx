import Breadcrumb from "../../helpers/Breadcrumb";
import OverviewChart from "./OverviewChart";
import DataWidget from "../../shared/component/DataWidget";
import LineChartsWidget from "../../shared/component/LineChartsWidgets";
import { ApexOptions } from "apexcharts";
import MultiLineChartWidget from "../../shared/component/MultiLineChartWidget";
import RadialBarChartWidget from "../../shared/component/RadialBarChartWidget";
import { useAppSelector, useAppDispatch } from "../../app/hooks";
import { fetchAlertsAsync, selectAlertList } from "../alertes/alertSlice";
import { fetchMissionsAsync, selectMissionList } from "../missions/missionSlice";
import { fetchRobotsAsync, selectFilteredRobots } from "../robots/robotSlice";
import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { getUsersAsync, selectUserList } from "../User/userSlice";
import { getRolesAsync, selectRoleList } from "../Roles/roleslice";



const DashboardPage: React.FC = () => {


    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const alerts = useAppSelector(selectAlertList);
    const missions = useAppSelector(selectMissionList);
    const robots = useAppSelector(selectFilteredRobots);

    const users = useAppSelector(selectUserList);
    const roles = useAppSelector(selectRoleList);

    const totalUsers = users.length;
    const totalRoles = roles.length;


    useEffect(() => {
        dispatch(fetchAlertsAsync());
        dispatch(fetchMissionsAsync());
        dispatch(fetchRobotsAsync());
        dispatch(getRolesAsync());
        dispatch(getUsersAsync());
    }, []);
    const totalAlerts = alerts.length;
    const criticalAlerts = alerts.filter(a => a.severity === "critical").length;
    const activeRobots = robots.filter(r =>
        r.status === "on_mission" || r.status === "idle"
    ).length;
    const runningMissions = missions.filter(m => m.status === "in_progress").length;
    const alertsByType = alerts.reduce((acc, a) => {
        acc[a.alert_type] = (acc[a.alert_type] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
    const severityStats = alerts.reduce((acc, a) => {
        acc[a.severity] = (acc[a.severity] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const missionStats = missions.reduce((acc, m) => {
        acc[m.status] = (acc[m.status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
    const robotStats = robots.reduce((acc, r) => {
        acc[r.status] = (acc[r.status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
    const alertsByDay = useMemo(() => {
        const result: Record<string, number> = {};

        alerts.forEach(a => {
            const day = new Date(a.created_at!).toLocaleDateString();
            result[day] = (result[day] || 0) + 1;
        });

        return result;
    }, [alerts]);
    const alertsByDaySeries = [
        {
            name: "Alertes",
            data: Object.values(alertsByDay),
        },
    ];

    const alertsByDayCategories = Object.keys(alertsByDay);

    const missionsByDay = useMemo(() => {
        const result: Record<string, number> = {};

        missions.forEach(m => {
            const day = new Date(m.created_at).toLocaleDateString();
            result[day] = (result[day] || 0) + 1;
        });

        return result;
    }, [missions]);
    const robotsActiveCount = robots.filter((r: any) => r.status === "on_mission" || r.status === "idle").length;

    const multiChartSeries = [
        {
            name: "Missions",
            data: Object.values(missionsByDay),
        },
        {
            name: "Robots actifs",
            data: Object.values(missionsByDay).map(() => robotsActiveCount),
        },
    ];

    const yearlySalesOptions: ApexOptions = {
        chart: {
            type: "bar",
            toolbar: { show: false },
        },
        colors: ["var(--bs-primary)"],
        plotOptions: {
            bar: {
                borderRadius: 6,
                columnWidth: "45%",
            },
        },
        dataLabels: { enabled: false },
        xaxis: {
            categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec",],
            labels: { style: { colors: "#adb0bb" } },
        },
        yaxis: { show: false },
        grid: { show: false },
    };


    const totalRobots = robots.length;

    const availableRobots = robots.filter(r =>
        r.status === "idle" ||
        r.status === "on_mission" ||
        r.status === "charging"
    ).length;

    const robotAvailabilityRate = totalRobots === 0
        ? 0
        : Math.round((availableRobots / totalRobots) * 100);

    const totalMissions = missions.length;
    const completedMissions = missions.filter(m => m.status === "completed").length;

    const missionCompletionRate = totalMissions === 0
        ? 0
        : Math.round((completedMissions / totalMissions) * 100);
    return (
        <>
            <div className="container-fluid">
                <div className="page-titles mb-5">
                    <div className="row mb-4">
                        <Breadcrumb data={{ icon: { icon: 'ti ti-home', link: '/' }, levels: [{ text: 'Accueil  ' }] }} />
                    </div>
                </div>
                <div className="row">
                    <DataWidget
                        icon="ti-alert-triangle"
                        value={criticalAlerts}
                        label="Alertes critiques"
                        color="danger"
                        progress={criticalAlerts}
                    />

                    <DataWidget
                        icon="ti-check"
                        value={totalAlerts}
                        label="Total alertes"
                        color="warning"
                        progress={totalAlerts}
                    />


                    <DataWidget
                        icon="ti-robot"
                        value={activeRobots}
                        label="Robots actifs"
                        color="info"
                        progress={activeRobots}
                    />


                    <DataWidget
                        icon="ti-map"
                        value={runningMissions}
                        label="Missions en cours"
                        color="primary"
                        progress={runningMissions}
                    />

                    <DataWidget
                        icon="ti-users"
                        value={totalUsers}
                        label="Utilisateurs"
                        color="danger"
                        progress={totalUsers}
                    />
                    <DataWidget
                        // icon="ti-box-off"
                        icon="ti-shield-check"
                        value={totalRoles}
                        label="Rôles"
                        color="danger"
                        progress={totalRoles}
                    />
                </div>
                <div className="row">
                    <LineChartsWidget
                        title="Évolution des alertes"
                        subtitle="7 derniers jours"
                        series={alertsByDaySeries}
                        options={{
                            ...yearlySalesOptions,
                            xaxis: {
                                categories: alertsByDayCategories,
                            },
                        }}
                    />
                </div>
                <div className="row">
                    <MultiLineChartWidget
                        title="Activité Opérationnelle"

                        subtitle="Comparaison missions vs robots"
                        series={multiChartSeries}


                        options={{
                            chart: { type: "line", toolbar: { show: false } },
                            xaxis: { categories: Object.keys(missionsByDay) },
                        }}
                        legends={[
                            { label: "Missions", color: "primary" },
                            { label: "Robots actifs", color: "info" },
                        ]}

                        footer={
                            <div className="d-flex justify-content-between mt-4">
                                <div className="d-flex align-items-center">
                                    <div className="bg-primary-subtle rounded-1 p-8 me-8">
                                        <i className="ti ti-grid-dots text-primary fs-6" />
                                    </div>
                                    <div>
                                        <p className="fs-3 mb-0">Missions</p>
                                        <h6 className="fw-semibold mb-0">{Object.values(missionsByDay).reduce((a, b) => a + b, 0)}</h6>
                                    </div>
                                </div>

                                <div className="d-flex align-items-center">
                                    <div className="text-bg-light rounded-1 p-8 me-8">
                                        <i className="ti ti-grid-dots text-muted fs-6" />
                                    </div>
                                    <div>
                                        <p className="fs-3 mb-0">Robots actifs</p>
                                        <h6 className="fw-semibold mb-0">{robotsActiveCount}</h6>
                                    </div>
                                </div>
                            </div>
                        }
                    />

                    <RadialBarChartWidget
                        title="Missions complétées"
                        subtitle="Taux de réussite"
                        yearlyLabel="Taux global"
                        yearlyValue={`${missionCompletionRate}%`}
                        series={[missionCompletionRate]}
                        options={{
                            chart: { type: "radialBar" },
                            plotOptions: {
                                radialBar: {
                                    hollow: { size: "70%" },
                                    dataLabels: {
                                        name: { fontSize: "16px" },
                                        value: { fontSize: "28px", fontWeight: "bold" }
                                    }
                                }
                            },
                            colors: ["#4caf50"],
                            labels: ["Succès"],
                            legend: { show: false }
                        }}
                        legends={[
                            { label: "Terminées", color: "success" },
                            { label: "Total missions", color: "primary" },
                        ]}
                        selectOptions={[]}
                        selectedOption=""


                    />


                </div>
            </div>
        </>
    )
}

export default DashboardPage