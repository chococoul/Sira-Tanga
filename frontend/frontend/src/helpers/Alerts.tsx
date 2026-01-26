import React, { useEffect, useState } from 'react';


interface AlertsProps {
    type: string;
    message: string;
}

const Alerts: React.FC<AlertsProps> = (props) => {

    const {
        type,
        message
    } = props;


    return (
        <>
            <div className={`alert alert-${type} text-${type}`} role="alert">
                <strong>{type === 'success' ? 'Succès' : 'Erreur'} - </strong> {message}
            </div>
        </>
    )
}

export default Alerts