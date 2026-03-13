import DashboardCard from '@/Components/DashboardCard';
import TenantLayout from '@/Layouts/TenantLayout';
import React from 'react';

type TenantDashboardProps = {
    students: number;
    teachers: number;
    classes: number;
    todayAttendance: number;
    feesDue: number;
};

export default function TenantDashboard({ students, teachers, classes, todayAttendance, feesDue }: TenantDashboardProps) {
    return (
        <div className="row g-4">
            <div className="col-md-4">
                <DashboardCard label="Active students" value={students} />
            </div>
            <div className="col-md-4">
                <DashboardCard label="Teachers" value={teachers} />
            </div>
            <div className="col-md-4">
                <DashboardCard label="Classes" value={classes} />
            </div>
            <div className="col-md-6">
                <DashboardCard label="Attendance today" value={todayAttendance} helper="Tracked absences" />
            </div>
            <div className="col-md-6">
                <DashboardCard label="Fees due" value={`$${feesDue}`} helper="Pending collection" />
            </div>
        </div>
    );
}

TenantDashboard.layout = (page: React.ReactNode) => <TenantLayout>{page}</TenantLayout>;
