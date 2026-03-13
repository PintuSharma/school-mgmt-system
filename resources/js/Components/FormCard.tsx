import React from 'react';

type FormCardProps = {
    title: string;
    description?: string;
    children: React.ReactNode;
};

export default function FormCard({ title, description, children }: FormCardProps) {
    return (
        <div className="card mb-4 shadow-sm">
            <div className="card-body">
                <h5 className="card-title">{title}</h5>
                {description && <p className="text-muted">{description}</p>}
                {children}
            </div>
        </div>
    );
}
