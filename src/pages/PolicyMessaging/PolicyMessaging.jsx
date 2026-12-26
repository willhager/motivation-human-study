import {useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef} from "react";


function PolicyMessaging({studyState}) {
    const [enoughPolicyTime, setEnoughPolicyTime] = useState(false);
    const enoughPolicyTimeRef = useRef(enoughPolicyTime);

    const navigate = useNavigate();
    const state = useLocation();
    const {username, uID, insertedID} = state.state;
    const policy = studyState.policy;

    const TOTAL_SECONDS = 120;

    const [deadline] = useState(() => {
        const key = `deadline-${uID}`;
        const saved = localStorage.getItem(key);
        if (saved) {
            return Number(saved);
        }
        const newDeadline = Date.now() + TOTAL_SECONDS * 1000;
        localStorage.setItem(key, String(newDeadline));
        return newDeadline;
    });

    const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);

    const hadTime = async () => {
            try {
                const res = await fetch(`/.netlify/functions/primes?id=${insertedID}`, {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        enoughPolicyTime: enoughPolicyTimeRef.current,
                        timestamp: new Date().toISOString(),
                    }),
                });

                if (!res.ok) {
                    throw new Error(`Server responded with ${res.status}`);
                }
            } catch (err) {
                console.error(err);
            }
    };
    

    useEffect(() => {
        const tick = () => {
            const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
            setSecondsLeft(remaining);
        };
        tick();
        const intervalId = setInterval(tick, 1000);
        return () => clearInterval(intervalId);
    }, [deadline]);

    useEffect(() => {
        if (secondsLeft <= 0) {
            localStorage.removeItem(`deadline-${uID}`);
            hadTime();
            navigate("/conversationbrief", { replace: true, state: { username, uID, insertedID } });
        }
    }, [secondsLeft, navigate, username, uID]);

    let policyText = ""
    switch (policy) {
        case "pro":
            policyText = "Currently, many universities across the country are considering adopting a uniform policy that would encourage use of generative AI, particularly for experimentation, in all coursework. This would involve use  of generative AI through a class website that links with an AI (e.g., ChatGPT, Claude, or an approved local model). The argument for the policy is that generative AI provides automated feedback on assignments before submission, generates practice problems beyond current coursework, and provides personalized learning that is readily available. Professors at the university will be required to point students to these tools for additional learning, alongside normal coursework and office hours. Furthermore, the expectation is that generative AI use will provide students with additional free time to participate in extracurriculars, allowing for more flourishing social lives.";
            break;
        case "anti":
            policyText = "Currently, many universities across the country are considering adopting a policy that would ban the use of generative AI related to all coursework. This can include uses of generative AI through a website (e.g., ChatGPT or Claude from their respective websites) or the use of other developed local models. The argument against generative AI use is that it slows the development of course-related skills, undermines the ability to discern between correct and incorrect answers, and lessens preparation for job interviews and ultimately the workforce. Professors at the university will be required to disallow generative AI tools, and use sophisticated detection methods to ensure it is not used.. Furthermore, the expectation is that banning generative AI will provide students with opportunities to connect with one another through study groups, allowing for more flourishing social lives.";
            break;
    }

    useEffect(() => {
        enoughPolicyTimeRef.current = enoughPolicyTime;
    }, [enoughPolicyTime]);

    return (
        <div className="page">
            <div className="box">
                <h1>University Considered AI Policy</h1>
                <div className="box-internal">
                    <p>With the rapid pace of advancement in the artificial intelligence (AI) field, a university is currently considering whether or not to create policy and regulation around the use of AI in the classroom. Given this policy will take effect at the university level, they are interested in learning about the student population’s stance on AI use in the classroom. More importantly, a university has partnered with the Computer Science department at the University of Rochester to administer surveys and discussions about the proposed policy and its persuasiveness.</p>
                </div>
                <div className="box-internal">
                    <h3 className="no-bottom-margin">Policy:</h3>
                    <p>{policyText}</p>
                    <p>This page will automatically redirect you to the next part of the study.</p>
                    <div className="row-centered">
                        <p>Check this if you had enough time to read all of the text on this page. Note that this has no effect on your reward and is merely used to help calibrate future iterations of the study.</p>
                        <input className="input-short" type="checkbox" checked={enoughPolicyTime} onChange={e => setEnoughPolicyTime(e.target.checked)}></input>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PolicyMessaging;