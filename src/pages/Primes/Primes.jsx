import {useLocation, useNavigate, Navigate} from "react-router-dom";
import {useState} from 'react';

import "./Primes.css"

function Primes({ studyState }) {
    const state = useLocation();
    const [errorMessage, setErrorMessage] = useState("");
    const [response1, setResponse1] = useState("");
    const [response2, setResponse2] = useState("");
    const [buttonText, setButtonText] = useState("Continue")

    const navigate = useNavigate();

    if (studyState.inConversation) {
        navigate("/inConversation");
    }

    if (!state.state?.username || !state.state?.uID) {
        return <Navigate to="/" replace />;
    }
    const { username, uID } = state.state;


    const on_button_clicked = async () => {
        if (!response1 || (!response2 && studyState.condition == "directional")) {
            setErrorMessage("Please ensure you've responded to all questions on the page.")
            return;
        }
        if (response1.length < 50 || (studyState.condition == "directional" && response2.length < 50)) {
            setErrorMessage("Please ensure you've responded thoughtfully to each question (minimum 50 characters).");
            return;
        }

        const id = await save();
        if (id){
            navigate("/importance", {replace: true, state: {username, uID, insertedID: id}});
        }
    }

    const save = async () => {
        setButtonText("Loading...");
        document.getElementById("next-button").disabled = true;
        let body = ""
        let condition = studyState.condition
        let studyID = studyState.id;
        if (studyState.condition == "directional"){
            body = JSON.stringify({
                    uID,
                    username,
                    response1,
                    response2,
                    condition,
                    studyID,
                    timestamp: new Date().toISOString(),
                })
        }
        else {
            body = JSON.stringify({
                    uID,
                    username,
                    response1,
                    condition,
                    studyID,
                    timestamp: new Date().toISOString(),
                })
        }
        try {
            const res = await fetch("/.netlify/functions/primes", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: body,
            });

            if (!res.ok) {
                throw new Error(`Server responded with ${res.status}`);
            }
            const result = await res.json();
            return result.insertedId;
        } catch (err) {
            console.error(err);
            document.getElementById("next-button").disabled = false;
            setButtonText("Continue");
            setErrorMessage("Something went wrong saving your information. Please try again.");
            return false;
        } finally {
            setButtonText("Continue");
            document.getElementById("next-button").disabled = false;
        }
    }

    let prime = "";
    let prime2 = "";
    let box1 = null;
    let box2 = null;
    switch (studyState.condition){
        case "accuracy":
            prime = "Artificial intelligence (AI) as a tool for higher education has received a lot of news attention, both for its advancements and its pitfalls. For this conversation, we want you to try to be as evenhanded about the issue as possible and carefully consider all of the reasons you might feel positively or negatively about AI use in universities. We are interested in understanding your opinions about both why people might support or why they might oppose this tool in order to get the most accurate student impressions we can. Please take a minute to reflect and write your thoughts below, making sure to also explain how you arrived at them. (Minimum 50 characters)";
            box1 = <textarea rows={4} maxLength={1500} required onChange={e => setResponse1(e.target.value)}></textarea>
            break;
        case "directional":
            prime = "The rise of artificial intelligence (AI), particularly its use in education and universities, is a very polarized issue, with some individuals supporting its use and others opposing it. Think about whether you mostly support or oppose the use of AI in universities. We are interested in understanding more about your position on the issue and encourage you to defend it in your conversation. Please take a minute to reflect on your preference and why you choose to prefer that stance over the other. Please state your preference and write your beliefs about it below. (Minimum 50 characters)";
            box1 = <textarea rows={4} maxLength={1500} required onChange={e => setResponse1(e.target.value)}></textarea>
            prime2 = "Now, please consider your biggest criticism of the other perspective. Why do you disagree with it? Please write those things below. (Minimum 50 characters)"
            box2 = <textarea rows={4} maxLength={1500} required onChange={e => setResponse2(e.target.value)}></textarea>
            break;
    }

    return (
        <div className = "page">
            <div className = "box">
                <h1>Written Opinions on AI in Higher Education</h1>
                <div className="box-internal">
                    <p>{prime}</p>
                    <p className="p-small-no-margin">{response1.length}/50 chars minimum</p>
                    {box1}
                    {!box2 && 
                        <button className="next-button" id="next-button" onClick={on_button_clicked}>{buttonText}</button> 
                    }
                </div>
                {box2 && 
                    <div className="box-internal">
                        <p>{prime2}</p>
                        <p className="p-small-no-margin">{response2.length}/50 chars minimum</p>
                        {box2}
                        <button className="next-button" id="next-button" onClick={on_button_clicked}>{buttonText}</button>
                    </div>
                }
                <h2 className="error-message">{errorMessage}</h2>
            </div>
        </div>
    )

}

export default Primes;