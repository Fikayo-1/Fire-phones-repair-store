import { useRef, useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowLeft, faArrowRight, faScrewdriverWrench } from '@fortawesome/free-solid-svg-icons'
import { setCredentials } from './authSlice'
import { useLoginMutation } from './authApiSlice'
import usePersist from '../../hooks/usePersist'
import useTitle from '../../hooks/useTitle'
import PulseLoader from 'react-spinners/PulseLoader'

// Public, read-only portfolio account. The server keeps it available (see scripts/seedDemo.js).
const DEMO_USERNAME = 'PortfolioDemo'
const DEMO_PASSWORD = 'FireDemo2026'

const Login = () => {
    useTitle('Team sign in | Fire Phones')

    const userRef = useRef()
    const errRef = useRef()
    const [username, setUsername] = useState(DEMO_USERNAME)
    const [password, setPassword] = useState(DEMO_PASSWORD)
    const [errMsg, setErrMsg] = useState('')
    const [persist, setPersist] = usePersist()
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [login, { isLoading }] = useLoginMutation()

    useEffect(() => userRef.current?.focus(), [])
    useEffect(() => setErrMsg(''), [username, password])

    const handleSubmit = async (event) => {
        event.preventDefault()
        try {
            const { accessToken } = await login({ username, password }).unwrap()
            dispatch(setCredentials({ accessToken }))
            navigate('/dash')
        } catch (error) {
            if (!error.status || error.status === 'FETCH_ERROR') setErrMsg('The repair server could not be reached. Check that the API is running and connected to MongoDB.')
            else if (error.status === 400) setErrMsg('Enter both your username and password.')
            else if (error.status === 401) setErrMsg('Those sign-in details were not recognised.')
            else if ([500, 502, 503].includes(error.status)) setErrMsg('The repair server returned an error. Check the API terminal; it may not be connected to MongoDB yet.')
            else setErrMsg(error.data?.message || 'Sign in failed. Please try again.')
            errRef.current?.focus()
        }
    }

    return (
        <main className="auth-shell">
            <aside className="auth-aside">
                <Link className="brand brand--inverse" to="/" aria-label="Fire Phones home">
                    <span className="brand__mark"><FontAwesomeIcon icon={faScrewdriverWrench} /></span>
                    <span className="brand__wordmark"><strong>FIRE</strong> PHONES<small>DEVICE REPAIR STUDIO</small></span>
                </Link>
                <div className="auth-aside__copy">
                    <p className="eyebrow"><span className="eyebrow__dot" /> TEAM WORKSPACE</p>
                    <h1>Good work<br />happens <em>together.</em></h1>
                    <p>Keep repair notes, team handoffs, and daily work moving in one calm, clear space.</p>
                    <div className="auth-aside__note"><span>01</span><span>One place for the details<br /><small>Notes, updates, and team access.</small></span></div>
                </div>
                <span className="auth-aside__footer">FIRE PHONES · REPAIR OPERATIONS</span>
            </aside>

            <section className="auth-panel" aria-labelledby="login-heading">
                <div className="auth-card">
                    <Link className="auth-back" to="/"><FontAwesomeIcon icon={faArrowLeft} /> Back to Fire Phones</Link>
                    <p className="eyebrow auth-card__eyebrow">EMPLOYEE ACCESS</p>
                    <h2 id="login-heading">Welcome back.</h2>
                    <p className="auth-card__intro">Sign in with your team account to continue.</p>
                    <p className="form-message" style={{ background: 'rgba(255,122,26,.12)', border: '1px solid rgba(255,122,26,.4)', borderRadius: 10, padding: '10px 12px' }}>
                        <strong>Demo account (read-only):</strong> the details below are filled in for you. Just press <em>Sign in</em> to explore the workspace.
                    </p>

                    <p ref={errRef} className={`form-message ${errMsg ? 'form-message--error' : ''}`} aria-live="assertive" tabIndex="-1">
                        {errMsg}
                    </p>

                    <form className="form auth-form" onSubmit={handleSubmit}>
                        <label className="form__label" htmlFor="username">Username</label>
                        <input
                            className="form__input"
                            type="text"
                            id="username"
                            ref={userRef}
                            value={username}
                            onChange={event => setUsername(event.target.value)}
                            autoComplete="username"
                            placeholder="Your team username"
                            required
                        />

                        <div className="form__label-row">
                            <label className="form__label" htmlFor="password">Password</label>
                            <span className="form__hint">Keep it private</span>
                        </div>
                        <input
                            className="form__input"
                            type="password"
                            id="password"
                            value={password}
                            onChange={event => setPassword(event.target.value)}
                            autoComplete="current-password"
                            placeholder="Enter your password"
                            required
                        />

                        <label htmlFor="persist" className="form__persist">
                            <input
                                type="checkbox"
                                className="form__checkbox"
                                id="persist"
                                onChange={() => setPersist(previous => !previous)}
                                checked={persist}
                            />
                            Keep me signed in on this device
                        </label>

                        <button className="button button--accent auth-submit" disabled={isLoading}>
                            {isLoading ? <PulseLoader color="#fff" size={7} /> : <>Sign in to workspace <FontAwesomeIcon icon={faArrowRight} /></>}
                        </button>
                    </form>
                    <p className="auth-card__footnote">Need an account? Ask a Fire Phones manager to set one up.</p>
                    <p className="auth-card__footnote">Demo credentials: <code>{DEMO_USERNAME}</code> / <code>{DEMO_PASSWORD}</code>. Demo access is read-only.</p>
                </div>
            </section>
        </main>
    )
}

export default Login
