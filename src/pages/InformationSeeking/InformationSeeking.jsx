import {useState} from 'react';
import {useNavigate, useLocation} from "react-router-dom";

function InformationSeeking({ studyState }) {

    const [errorText, setErrorText] = useState(null);

    const [pro1, setpro1] = useState(false);
    const pro1_article = "'How AI Is Changing Higher Education For the Better'"
    const [pro2, setpro2] = useState(false);
    const pro2_article = "'Chatbot TAs, coding on the fly: Here's how these educators weave AI into their classrooms'"
    const [pro3, setpro3] = useState(false);
    const pro3_article = "'Supplementing Learning When Needed: The Role A.I. Should Have in Schools'"
    const [pro4, setpro4] = useState(false);
    const pro4_article = "'AI Can Add, Not Just Subtract, From Learning'"

    const [anti1, setanti1] = useState(false);
    const anti1_article = "'The risks of AI in schools outweigh the benefits'"
    const [anti2, setanti2] = useState(false);
    const anti2_article = "'AI is changing how students learn — or avoid learning'"
    const [anti3, setanti3] = useState(false);
    const anti3_article = "'The Anti-A.I. Campus Movement Is Growing'"
    const [anti4, setanti4] = useState(false);
    const anti4_article = "'Ten Cons of Using AI in Social Work'"

    const [no, setno] = useState(false);
    const nochoice = "I would not receive information from any of these."

    const [buttonText, setButtonText] = useState("Continue")

    const navigate = useNavigate();
    const state = useLocation();
    const {username, uID, insertedID} = state.state;

    
    const on_button_clicked = async () => {
        let count_selected = 0

        if (pro1){
            count_selected = count_selected + 1
        }
        if (pro2){
            count_selected = count_selected + 1
        }
        if (pro3){
            count_selected = count_selected + 1
        }
        if (pro4){
            count_selected = count_selected + 1
        }
        if (anti1){
            count_selected = count_selected + 1
        }
        if (anti2){
            count_selected = count_selected + 1
        }
        if (anti3){
            count_selected = count_selected + 1
        }
        if (anti4){
            count_selected = count_selected + 1
        }

        console.log(count_selected)

        if (no & count_selected != 0){
            setErrorText("Cannot select no information and information.");
        }
        else if (!no & count_selected == 0){
            setErrorText("Please select at least one.");
        }
        else if (count_selected > 4){
            setErrorText("Please select up to 4.");
        }
        else {
            const id = await save();
            if (id){
                navigate("/debrief1", {replace: true, state: {username, uID, insertedID: id}});
            }
        }
    }


    const save = async () => {
        setButtonText("Loading...");
        document.getElementById("next-button").disabled = true;
        const condition = studyState.condition;
        const policy = studyState.policy;
        let studyID = studyState.id;

        try {
            const res = await fetch(`/.netlify/functions/post_survey?id=${insertedID}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    pro1,
                    pro2,
                    pro3,
                    pro4,
                    anti1,
                    anti2,
                    anti3,
                    anti4,
                    no
                }),
            });

            if (!res.ok) {
                throw new Error(`Server responded with ${res.status}`);
            }
            const result = await res.json();
            return insertedID;
        } catch (err) {
            console.error(err);
            setErrorText("Something went wrong saving your information. Please try again.");
            setButtonText("Continue");
            document.getElementById("next-button").disabled = false;
            return false;
        } finally {
            setButtonText("Continue");
            document.getElementById("next-button").disabled = false;
        }
    }

    return (
        <div className="page">
            <div className="box">
                <h1>Additional Information Preference</h1>
                <div className="box-internal">

                    <p>If you were seeking more information about the topic, which of the following articles would you choose based on the headline? (select up to 4):</p>
                    <div className="row-centered">
                        <label key={pro1}>
                        <input
                            type="checkbox"
                            checked={pro1 == true}
                            onChange={() => setpro1(!pro1)}
                        />
                        {pro1_article}
                        </label>
                    </div>
                    <p></p>
                    <div className="row-centered">
                        <label key={anti1}>
                        <input
                            type="checkbox"
                            checked={anti1 == true}
                            onChange={() => setanti1(!anti1)}
                        />
                        {anti1_article}
                        </label>
                    </div>
                    <p></p>
                    <div className="row-centered">
                        <label key={pro2}>
                        <input
                            type="checkbox"
                            checked={pro2 == true}
                            onChange={() => setpro2(!pro2)}
                        />
                        {pro2_article}
                        </label>
                    </div>
                    <p></p>
                    <div className="row-centered">
                        <label key={anti2}>
                        <input
                            type="checkbox"
                            checked={anti2 == true}
                            onChange={() => setanti2(!anti2)}
                        />
                        {anti2_article}
                        </label>
                    </div>
                    <p></p>
                    <div className="row-centered">
                        <label key={pro3}>
                        <input
                            type="checkbox"
                            checked={pro3 == true}
                            onChange={() => setpro3(!pro3)}
                        />
                        {pro3_article}
                        </label>
                    </div>
                    <p></p>
                    <div className="row-centered">
                        <label key={anti3}>
                        <input
                            type="checkbox"
                            checked={anti3 == true}
                            onChange={() => setanti3(!anti3)}
                        />
                        {anti3_article}
                        </label>
                    </div>
                    <p></p>
                    <div className="row-centered">
                        <label key={pro4}>
                        <input
                            type="checkbox"
                            checked={pro4 == true}
                            onChange={() => setpro4(!pro4)}
                        />
                        {pro4_article}
                        </label>
                    </div>
                    <p></p>
                    <div className="row-centered">
                        <label key={anti4}>
                        <input
                            type="checkbox"
                            checked={anti4 == true}
                            onChange={() => setanti4(!anti4)}
                        />
                        {anti4_article}
                        </label>
                    </div>
                    <p></p>
                    <div className="row-centered">
                        <label key={no}>
                        <input
                            type="checkbox"
                            checked={no == true}
                            onChange={() => setno(!no)}
                        />
                        {nochoice}
                        </label>
                    </div>
                    <button className="next-button" id="next-button" onClick={on_button_clicked} disabled={buttonText === "Loading..."}>{buttonText}</button>
                    <h2 className="error-message">{errorText}</h2>
                </div>
            </div>
        </div>
    )
}

export default InformationSeeking;