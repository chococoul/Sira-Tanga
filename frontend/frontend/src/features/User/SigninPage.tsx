import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { selectIsLogged, signinAsync, selectAuthStatus, sendForgotPasswordCodeAsync, changePasswordByCodeAsync } from "../auth/authSlice";
import Spinners from "../../helpers/Spinners";
import Alerts from "../../helpers/Alerts";
import { useNavigate } from "react-router-dom";

export function SigninPage() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const logged = useAppSelector(selectIsLogged);
    const [displayErrorMessage, setDisplayErrorMessage] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState("");
    const [forgotPassword, setForgotPassword] = useState<boolean>(false);
    const [signinData, setSigninData] = useState<ISigninData>({ email: "", password: "" });
    const [email, setEmail] = useState<string>("");
    const [changePassword, setChangePassword] = useState<boolean>(false);
    const [changePasswordByCode, setChangePasswordByCode] = useState<IForgetData>({ newPassword: "", email: "", code: "" });

    useEffect(() => {
        if (logged) {
            window.location.href = "/dashboard";
        }
    }, [logged]);
    const status = useAppSelector(selectAuthStatus);

    const submit = () => {
        dispatch(signinAsync(signinData)).then((resp) => {
            if (resp.meta.requestStatus === "fulfilled") {
                setDisplayErrorMessage(false);
            } else {
                setDisplayErrorMessage(true);
                setErrorMessage(`L'email et/ou le mot e passe incorrecte.`);
            }
        });
    };

    const handleForgotPassword = () => {
        dispatch(sendForgotPasswordCodeAsync(email)).then((resp) => {
            if (resp.meta.requestStatus === "fulfilled") {
                setChangePassword(true);
                setForgotPassword(false);
                setDisplayErrorMessage(false);
            } else if (resp.meta.requestStatus === "rejected") {
                setDisplayErrorMessage(true);
                setErrorMessage(`L'email est incorrecte.`);
            }
        });
    };

    const handleChangePasswordByCode = () => {
        setChangePasswordByCode((prevState: IForgetData) => {
            return { ...prevState, email: email };
        });
        dispatch(
            changePasswordByCodeAsync({
                email: email,
                code: changePasswordByCode.code!,
                newPassword: changePasswordByCode.newPassword!,
            })
        ).then((resp) => {
            if (resp.meta.requestStatus === "fulfilled") {
                navigate("/login");
                // dispatch(signinAsync({ email: email, password: changePasswordByCode.newPassword! }));
            } else if (resp.meta.requestStatus === "rejected") {
                setDisplayErrorMessage(true);
                setErrorMessage(`Le code et/ou l'email est incorrecte.`);
            }
        });
    };

    return (
        <>
            <div id="main-wrapper" className="auth-customizer-none">
                <div className="position-relative overflow-hidden radial-gradient min-vh-100 w-100 d-flex align-items-center justify-content-center">
                    <div className="d-flex align-items-center justify-content-center w-100">
                        <div className="row justify-content-center w-100">
                            <div className="col-md-8 col-lg-6 col-xxl-3 auth-card">
                                <div className="card mb-0">
                                    <div className="card-body">
                                        <a
                                            href="#"
                                            onClick={(e) => e.preventDefault()}
                                            className="text-nowrap logo-img text-center d-block mb-5 w-100"
                                        >
                                            <img src="/assets/images/logos/Logo.png" className="dark-logo" alt="Logo-Dark" />
                                        </a>

                                        {forgotPassword ? (
                                            <>
                                                <div className="mb-3">
                                                    <label className="form-label">Email</label>
                                                    <input
                                                        name="forgotPassword"
                                                        value={email}
                                                        type="email"
                                                        className="form-control"
                                                        onChange={(event) => {
                                                            setEmail(event.target.value);
                                                            setChangePasswordByCode((prevState: IForgetData) => {
                                                                return { ...prevState, email: event.target.value };
                                                            });
                                                        }}
                                                    />
                                                </div>
                                                <button className="btn btn-primary w-100 py-8 mb-4 rounded-2" onClick={handleForgotPassword} disabled={status === "pending"}>
                                                    <span className="align-items-center gap-4">
                                                        <span className="me-2"> Soumettre</span>
                                                        {status === "pending" && <Spinners sizeFromProps={1} />}
                                                    </span>
                                                </button>
                                                {displayErrorMessage && <Alerts type="danger" message={errorMessage} />}
                                            </>
                                        ) : changePassword === true ? (
                                            <>
                                                <div className="mb-3">
                                                    <label className="form-label">Code</label>
                                                    <input
                                                        type="numric"
                                                        name="code"
                                                        value={changePasswordByCode.code}
                                                        className="form-control"
                                                        aria-describedby="emailHelp"
                                                        onChange={(event) =>
                                                            setChangePasswordByCode((prevState: IForgetData) => {
                                                                return { ...prevState, code: event.target.value };
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <div className="mb-4">
                                                    <label className="form-label">Mot de passe</label>
                                                    <input
                                                        type="password"
                                                        name="newPassword"
                                                        value={changePasswordByCode.newPassword}
                                                        className="form-control"
                                                        onChange={(event) =>
                                                            setChangePasswordByCode((prevState: IForgetData) => {
                                                                return { ...prevState, newPassword: event.target.value };
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <button className="btn btn-primary w-100 py-8 mb-4 rounded-2" onClick={(e) => handleChangePasswordByCode()} disabled={status === "pending"}>
                                                    <span className="align-items-center gap-4">
                                                        <span className="me-2"> Soumettre</span>
                                                        {status === "pending" && <Spinners sizeFromProps={1} />}
                                                    </span>
                                                </button>
                                                {displayErrorMessage && <Alerts type="danger" message={errorMessage} />}
                                            </>
                                        ) : (
                                            <>
                                                <div className="mb-3">
                                                    <label htmlFor="exampleInputEmail1" className="form-label">
                                                        Email
                                                    </label>
                                                    <input
                                                        type="email"
                                                        value={signinData.email}
                                                        className="form-control"
                                                        id="exampleInputEmail1"
                                                        aria-describedby="emailHelp"
                                                        onChange={(event) =>
                                                            setSigninData((prevState: ISigninData) => {
                                                                return { ...prevState, email: event.target.value };
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <div className="mb-4">
                                                    <label className="form-label">Mot de passe</label>
                                                    <input
                                                        type="password"
                                                        value={signinData.password}
                                                        className="form-control"
                                                        onChange={(event) =>
                                                            setSigninData((prevState: ISigninData) => {
                                                                return { ...prevState, password: event.target.value };
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <button className="btn btn-primary w-100 py-8 mb-4 rounded-2" onClick={(e) => submit()} disabled={status === "pending"}>
                                                    <span className="align-items-center gap-4">
                                                        <span className="me-2">Se connecter</span>
                                                        {status === "pending" && <Spinners sizeFromProps={1} />}
                                                    </span>
                                                </button>
                                                {displayErrorMessage && <Alerts type="danger" message={errorMessage} />}
                                                <div className="flex justify-between mb-6">
                                                    <a
                                                        className="text-primary-600 hover:underline"
                                                        href="#"
                                                        onClick={(e) => {
                                                            setForgotPassword(true);
                                                            setDisplayErrorMessage(false);
                                                        }}
                                                    >
                                                        Mot de passe oublié?
                                                    </a>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
