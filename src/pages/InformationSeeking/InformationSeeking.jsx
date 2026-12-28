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
    const anti4_article = "'Ten Cons of Using AI in School Work'"

    const [no, setno] = useState(false);
    const nochoice = "I would not receive information from any of these."

    const [buttonText, setButtonText] = useState("Continue")

    const navigate = useNavigate();
    const state = useLocation();
    const {username, uID, insertedID, orderArticles} = state.state;

    let order_articles_title = ["'How AI Is Changing Higher Education For the Better'", "'Chatbot TAs, coding on the fly: Here's how these educators weave AI into their classrooms'", "'Supplementing Learning When Needed: The Role A.I. Should Have in Schools'", "'AI Can Add, Not Just Subtract, From Learning'", "'The risks of AI in schools outweigh the benefits'", "'AI is changing how students learn — or avoid learning'", "'The Anti-A.I. Campus Movement Is Growing'", "'Ten Cons of Using AI in School Work'"]
    let order_set = [pro1, pro2, pro3, pro4, anti1, anti2, anti3, anti4]
    let order_functions = [setpro1, setpro2, setpro3, setpro4, setanti1, setanti2, setanti3, setanti4]


    function shuffle(oa, array1, array2, array3) {
        console.log(oa)
        
        // While there remain elements to shuffle...
        let updated_arr1 = []
        let updated_arr2 = []
        let updated_arr3 = []
        for (var i = 0; i < oa.length; i++){
            let currentIndex = oa[i]

            updated_arr1.push(array1[currentIndex])

            updated_arr2.push(array2[currentIndex])

            updated_arr3.push(array3[currentIndex])
        }

        return [updated_arr1, updated_arr2, updated_arr3]
    }

    // Used like so
    console.log(orderArticles)
    const sorted = shuffle(orderArticles, order_articles_title, order_set, order_functions);
    const set_articles = sorted[0]
    const set_vars = sorted[1]
    const set_func = sorted[2]
    console.log(order_articles_title);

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
                    shuffled_order: orderArticles,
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
                    <div class="jumble-proanti">
                        <div className="row-centered">
                            <label key={set_vars[0]}>
                            <input
                                type="checkbox"
                                checked={set_vars[0] == true}
                                onChange={() => set_func[0](!set_vars[0])}
                            />
                            {set_articles[0]}
                            </label>
                        </div>
                        <p></p>
                        <div className="row-centered">
                            <label key={set_vars[1]}>
                            <input
                                type="checkbox"
                                checked={set_vars[1] == true}
                                onChange={() => set_func[1](!set_vars[1])}
                            />
                            {set_articles[1]}
                            </label>
                        </div>
                        <p></p>
                        <div className="row-centered">
                            <label key={set_vars[2]}>
                            <input
                                type="checkbox"
                                checked={set_vars[2] == true}
                                onChange={() => set_func[2](!set_vars[2])}
                            />
                            {set_articles[2]}
                            </label>
                        </div>
                        <p></p>
                        <div className="row-centered">
                            <label key={set_vars[3]}>
                            <input
                                type="checkbox"
                                checked={set_vars[3] == true}
                                onChange={() => set_func[3](!set_vars[3])}
                            />
                            {set_articles[3]}
                            </label>
                        </div>
                        <p></p>
                        <div className="row-centered">
                            <label key={set_vars[4]}>
                            <input
                                type="checkbox"
                                checked={set_vars[4] == true}
                                onChange={() => set_func[4](!set_vars[4])}
                            />
                            {set_articles[4]}
                            </label>
                        </div>
                        <p></p>
                        <div className="row-centered">
                            <label key={set_vars[5]}>
                            <input
                                type="checkbox"
                                checked={set_vars[5] == true}
                                onChange={() => set_func[5](!set_vars[5])}
                            />
                            {set_articles[5]}
                            </label>
                        </div>
                        <p></p>
                        <div className="row-centered">
                            <label key={set_vars[6]}>
                            <input
                                type="checkbox"
                                checked={set_vars[6] == true}
                                onChange={() => set_func[6](!set_vars[6])}
                            />
                            {set_articles[6]}
                            </label>
                        </div>
                        <p></p>
                        <div className="row-centered">
                            <label key={set_vars[7]}>
                            <input
                                type="checkbox"
                                checked={set_vars[7] == true}
                                onChange={() => set_func[7](!set_vars[7])}
                            />
                            {set_articles[7]}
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
                    </div>
                    <button className="next-button" id="next-button" onClick={on_button_clicked} disabled={buttonText === "Loading..."}>{buttonText}</button>
                    <h2 className="error-message">{errorText}</h2>
                </div>
            </div>
        </div>
    )
}

export default InformationSeeking;