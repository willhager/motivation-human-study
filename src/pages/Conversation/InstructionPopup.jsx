import { useEffect, useState } from "react"

function InstructionPopup({ studyState, onClose }){
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        setVisible(true); 

        document.body.classList.add("no-scroll"); //prevent scrolling on rest of site

        const handleEsc = (e) => {
        if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleEsc);

        return () => {
        document.body.classList.remove("no-scroll");
        window.removeEventListener("keydown", handleEsc);
        };
    }, [onClose]);

    let policyText = ""
    switch (studyState.policy) {
        case "pro":
            policyText = "Currently, many universities across the country are considering adopting a uniform policy that would encourage use of generative AI, particularly for experimentation, in all coursework. This would involve use  of generative AI through a class website that links with an AI (e.g., ChatGPT, Claude, or an approved local model). The argument for the policy is that generative AI provides automated feedback on assignments before submission, generates practice problems beyond current coursework, and provides personalized learning that is readily available. Professors at the university will be required to point students to these tools for additional learning, alongside normal coursework and office hours. Furthermore, the expectation is that generative AI use will provide students with additional free time to participate in extracurriculars, allowing for more flourishing social lives.";
            break;
        case "anti":
            policyText = "Currently, many universities across the country are considering adopting a policy that would ban the use of generative AI related to all coursework. This can include uses of generative AI through a website (e.g., ChatGPT or Claude from their respective websites) or the use of other developed local models. The argument against generative AI use is that it slows the development of course-related skills, undermines the ability to discern between correct and incorrect answers, and lessens preparation for job interviews and ultimately the workforce. Professors at the university will be required to disallow generative AI tools, and use sophisticated detection methods to ensure it is not used.. Furthermore, the expectation is that banning generative AI will provide students with opportunities to connect with one another through study groups, allowing for more flourishing social lives.";
            break;
    }

    //overlay onClick closes function if you click outside of the box
    //content onClick prevents click passthrough so you don't accidentally click "behind" the box
    return(
        <div className={`popup-overlay ${visible ? "show" : ""}`} onClick={onClose}>
            <div className={`popup-content ${visible ? "show" : ""}`} onClick={(e) => e.stopPropagation()}>
                <button className="popup-close" onClick={onClose}>
                    X
                </button>
                <p>With the rapid pace of advancement in the artificial intelligence (AI) field, a university is currently considering whether or not to create policy and regulation around the use of AI in the classroom. Given this policy will take effect at the university level, they are interested in learning about the student population’s stance on AI use in the classroom. More importantly, a university has partnered with the Computer Science department at the University of Rochester to administer surveys and discussions about the proposed policy and its persuasiveness.</p>
                <p>{policyText}</p>
                <p>You will now interact with other students virtually regarding the policy you just received. Both you and the other students saw the same policy. Please take 10 minutes to discuss the topic and the topic only.</p>
                <ul>     
                        <li> Do not include any personally identifiable information (PII) such as names, emails, etc. in your conversations. </li>
                        <li> Provide at least 5 responses to the conversation to receive payment. </li>
                        <li> While the topic covers generative AI, the study is interested in the true opinions of students, so please write your own responses. Failure to comply with staying on topic and using AI will result in a lack of payment.</li>
                        {/* <li> Feel free to use time to find outside information to support the conversation. </li> */}
                        <li> If you use outside information, select sources written by other humans (and not AI generated summaries, such as Google AI Overviews). </li>
                </ul>
                <p>Additionally, feel free to open additional tabs to find outside information to support the conversation.</p>
            </div>
        </div>
    );
};

export default InstructionPopup;