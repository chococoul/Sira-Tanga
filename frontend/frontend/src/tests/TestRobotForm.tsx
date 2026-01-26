import React, { useState } from 'react';
import { useAppDispatch } from '../app/hooks';
import { createRobotAsync } from '../features/robots/robotSlice';
import { IRobot } from '../type'; // Import your IRobot type

const TestRobotForm: React.FC = () => {
    const dispatch = useAppDispatch();

    // Use a type that accepts all possible status values
    const [formData, setFormData] = useState<{
        name: string;
        battery_level: number;
        status: IRobot['status']; // Use the status type from IRobot
        latitude: number;
        longitude: number;
        model: string;
        capabilities: string[];
    }>({
        name: '',
        battery_level: 100,
        status: 'idle', // Now this can be any valid status
        latitude: 12.65,
        longitude: -8.0,
        model: 'Sira-Tanga V1',
        capabilities: ['cleaning', 'surveillance']
    });

    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Dans TestRobotForm.tsx, mettez à jour handleSubmit:
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            console.log('📝 Données du formulaire:', formData);
            console.log('🔗 URL attendue: http://localhost:8000/robots/'); // IMPORTANT: slash à la fin
            console.log('🔧 Méthode: POST');

            const response = await dispatch(createRobotAsync(formData));

            console.log('🔄 Réponse Redux:', response);

            if (response.meta.requestStatus === 'fulfilled') {
                console.log('🎉 Succès! Données:', response.payload);
                setResult({
                    success: true,
                    message: 'Robot créé avec succès!',
                    data: response.payload
                });
            } else {
                console.log('❌ Échec. Erreur:', response.payload);
                setResult({
                    success: false,
                    message: 'Échec de la création du robot',
                    error: response.payload
                });
                setError(response.payload as string);
            }
        } catch (err: any) {
            console.error('💥 Erreur dans handleSubmit:', err);
            setError(err.message || 'Une erreur est survenue');
            setResult({
                success: false,
                message: 'Erreur lors de la création',
                error: err.message
            });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        if (name === 'battery_level' || name === 'latitude' || name === 'longitude') {
            setFormData(prev => ({
                ...prev,
                [name]: parseFloat(value)
            }));
        } else if (name === 'status') {
            setFormData(prev => ({
                ...prev,
                [name]: value as IRobot['status'] // Type assertion
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleCapabilityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;

        setFormData(prev => {
            const currentCapabilities = [...prev.capabilities];

            if (checked) {
                if (!currentCapabilities.includes(value)) {
                    currentCapabilities.push(value);
                }
            } else {
                const index = currentCapabilities.indexOf(value);
                if (index > -1) {
                    currentCapabilities.splice(index, 1);
                }
            }

            return {
                ...prev,
                capabilities: currentCapabilities
            };
        });
    };

    // Test data with correct typing
    const testData: Array<{
        name: string;
        battery_level: number;
        status: IRobot['status'];
        latitude: number;
        longitude: number;
        model: string;
        capabilities: string[];
    }> = [
            {
                name: 'Sira-Test-001',
                battery_level: 100,
                status: 'idle',
                latitude: 12.65,
                longitude: -8.0,
                model: 'Sira-Tanga Test V1',
                capabilities: ['cleaning']
            },
            {
                name: 'Sira-Test-002',
                battery_level: 85,
                status: 'on_mission',
                latitude: 12.651,
                longitude: -7.998,
                model: 'Sira-Tanga Pro',
                capabilities: ['cleaning', 'surveillance']
            },
            {
                name: 'Sira-Test-003',
                battery_level: 45,
                status: 'charging',
                latitude: 12.652,
                longitude: -7.997,
                model: 'Sira-Tanga V2',
                capabilities: ['watering', 'monitoring']
            },
            {
                name: 'Sira-Test-004',
                battery_level: 20,
                status: 'maintenance',
                latitude: 12.653,
                longitude: -7.996,
                model: 'Sira-Tanga Maintenance',
                capabilities: ['cleaning', 'waste_collection']
            }
        ];

    const fillTestData = (index: number) => {
        if (index >= 0 && index < testData.length) {
            setFormData(testData[index]);
        }
    };

    // All possible status options
    const statusOptions: Array<{ value: IRobot['status']; label: string }> = [
        { value: 'idle', label: 'Disponible (idle)' },
        { value: 'on_mission', label: 'En mission (on_mission)' },
        { value: 'charging', label: 'En charge (charging)' },
        { value: 'maintenance', label: 'Maintenance' },
        { value: 'error', label: 'Erreur' },
    ];

    return (
        <div className="container mt-5">
            <div className="card">
                <div className="card-header bg-primary text-white">
                    <h4>Test API Création Robot</h4>
                </div>
                <div className="card-body">
                    <div className="row mb-4">
                        <div className="col">
                            {testData.map((data, index) => (
                                <button
                                    key={index}
                                    className={`btn btn-outline-primary me-2 mb-2 ${formData.name === data.name ? 'active' : ''}`}
                                    onClick={() => fillTestData(index)}
                                >
                                    Test Data {index + 1}
                                </button>
                            ))}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Nom du robot *</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="Ex: Sira-001"
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Modèle</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    name="model"
                                    value={formData.model}
                                    onChange={handleChange}
                                    placeholder="Ex: Sira-Tanga V1"
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Niveau de batterie *</label>
                                <input
                                    type="range"
                                    className="form-range"
                                    name="battery_level"
                                    min="0"
                                    max="100"
                                    step="1"
                                    value={formData.battery_level}
                                    onChange={handleChange}
                                />
                                <div className="d-flex justify-content-between">
                                    <span>0%</span>
                                    <span className={`fw-bold ${formData.battery_level > 70 ? 'text-success' :
                                        formData.battery_level > 30 ? 'text-warning' : 'text-danger'
                                        }`}>
                                        {formData.battery_level}%
                                    </span>
                                    <span>100%</span>
                                </div>
                                <input
                                    type="number"
                                    className="form-control mt-2"
                                    name="battery_level"
                                    min="0"
                                    max="100"
                                    value={formData.battery_level}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Statut *</label>
                                <select
                                    className="form-select"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    required
                                >
                                    {statusOptions.map(option => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Latitude *</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="latitude"
                                    step="any"
                                    value={formData.latitude}
                                    onChange={handleChange}
                                    required
                                />
                                <small className="text-muted">Bamako: 12.65</small>
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Longitude *</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="longitude"
                                    step="any"
                                    value={formData.longitude}
                                    onChange={handleChange}
                                    required
                                />
                                <small className="text-muted">Bamako: -8.0</small>
                            </div>

                            <div className="col-12 mb-3">
                                <label className="form-label">Capacités</label>
                                <div className="row">
                                    {['cleaning', 'surveillance', 'watering', 'waste_collection', 'monitoring', 'transport'].map(capability => (
                                        <div className="col-md-4" key={capability}>
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    id={`cap-${capability}`}
                                                    value={capability}
                                                    checked={formData.capabilities.includes(capability)}
                                                    onChange={handleCapabilityChange}
                                                />
                                                <label className="form-check-label" htmlFor={`cap-${capability}`}>
                                                    {capability === 'cleaning' && 'Nettoyage'}
                                                    {capability === 'surveillance' && 'Surveillance'}
                                                    {capability === 'watering' && 'Arrosage'}
                                                    {capability === 'waste_collection' && 'Collecte déchets'}
                                                    {capability === 'monitoring' && 'Monitoring'}
                                                    {capability === 'transport' && 'Transport'}
                                                </label>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="mt-4">
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                        Création en cours...
                                    </>
                                ) : 'Tester la création'}
                            </button>
                            <button
                                type="button"
                                className="btn btn-outline-secondary ms-2"
                                onClick={() => {
                                    setFormData({
                                        name: '',
                                        battery_level: 100,
                                        status: 'idle',
                                        latitude: 12.65,
                                        longitude: -8.0,
                                        model: 'Sira-Tanga V1',
                                        capabilities: ['cleaning', 'surveillance']
                                    });
                                    setResult(null);
                                    setError(null);
                                }}
                            >
                                Réinitialiser
                            </button>
                        </div>
                    </form>

                    {error && (
                        <div className="alert alert-danger mt-4">
                            <h5>Erreur:</h5>
                            <p>{error}</p>
                        </div>
                    )}

                    {result && (
                        <div className={`alert alert-${result.success ? 'success' : 'danger'} mt-4`}>
                            <h5>{result.success ? '✅ Succès!' : '❌ Échec'}</h5>
                            <p>{result.message}</p>

                            {result.data && (
                                <div className="mt-3">
                                    <h6>Données retournées:</h6>
                                    <pre className="bg-light p-3 rounded">
                                        {JSON.stringify(result.data, null, 2)}
                                    </pre>
                                </div>
                            )}

                            {result.error && (
                                <div className="mt-3">
                                    <h6>Erreur détaillée:</h6>
                                    <pre className="bg-light p-3 rounded">
                                        {typeof result.error === 'object'
                                            ? JSON.stringify(result.error, null, 2)
                                            : result.error}
                                    </pre>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="mt-4">
                        <h5>Données qui seront envoyées à l'API:</h5>
                        <pre className="bg-light p-3 rounded">
                            {JSON.stringify(formData, null, 2)}
                        </pre>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TestRobotForm;