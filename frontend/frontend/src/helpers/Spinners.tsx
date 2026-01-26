import React, { useEffect, useState } from 'react';

interface SpinnersProps {
    sizeFromProps?: number;
}

const Spinners: React.FC<SpinnersProps> = (props) => {
    const {
        sizeFromProps
    } = props;
    const [size, setSize] = useState<number>(1);

    useEffect(() => {
        if (sizeFromProps && sizeFromProps !== null) {
            setSize(sizeFromProps)
        }
    }, [sizeFromProps])

    return (
        <div className="spinner-border" style={{ width: `${size}rem`, height: `${size}rem` }} role="status">
            <span className="visually-hidden">Loading...</span>
        </div>
    )
}

export default Spinners