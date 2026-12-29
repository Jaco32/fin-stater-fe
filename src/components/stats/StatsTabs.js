import { useNavigate } from 'react-router-dom';

function StatsTabs() {
    console.log('StatsTabs - entered')

    const navigate = useNavigate();

    function navigateToStat(path) {
        navigate(path);
    }

    return (
        <ul className="nav nav-tabs small justify-content-center mt-2">
            <li className="nav-item">
                <a className={window.location.pathname === '/overall' ? 'nav-link active' : 'nav-link'}  onClick={() => navigateToStat("/overall")}>Całościowe</a>
            </li>
            <li className="nav-item">
                <a className={window.location.pathname === '/monthly' ? 'nav-link active' : 'nav-link'} onClick={() => navigateToStat("/monthly")}>Miesięczne</a>
            </li>
            <li className="nav-item">
                <a className={window.location.pathname === '/categorized' ? 'nav-link active' : 'nav-link'} onClick={() => navigateToStat("/categorized")}>Kategoryzowane</a>
            </li>
        </ul>
    )
}

export default StatsTabs;
