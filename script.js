document.addEventListener("DOMContentLoaded", function() {
    const userName = document.getElementById("user-name");
    const searchBtn = document.getElementById("search-btn");
    const easyProgress = document.getElementById("easy-count");
    const mediumProgress = document.getElementById("medium-count");
    const hardProgress = document.getElementById("hard-count");
    const gridsProgress = document.getElementById("grid-chart");
    const statusContainer = document.querySelector(".stats-cont");
    const progressContainer = document.querySelector(".progress-charts");
    statusContainer.style.display = "none";

    function updateProgress(solved, total, label, circle){
        const progressPercent = (solved/total)*100;
        label.textContent = `${solved}/${total}`;
        circle.style.setProperty("--progress-degree",`${progressPercent}%`);
    }

    function displayUserData(progressData){
            const totalQuesCount = progressData.data.allQuestionsCount[0].count;
            const totalEasyQuesCount = progressData.data.allQuestionsCount[1].count;
            const totalMediumQuesCount = progressData.data.allQuestionsCount[2].count;
            const totalHardQuesCount = progressData.data.allQuestionsCount[3].count;
            const totalSolvedQues = progressData.data.matchedUser.submitStats.acSubmissionNum[0].count;
            const totalEasySolvedQues = progressData.data.matchedUser.submitStats.acSubmissionNum[1].count;
            const totalMediumSolvedQues = progressData.data.matchedUser.submitStats.acSubmissionNum[2].count;
            const totalHardSolvedQues = progressData.data.matchedUser.submitStats.acSubmissionNum[3].count;
            
            updateProgress(totalEasySolvedQues, totalEasyQuesCount, easyProgress, easyProgress.parentElement);
            updateProgress(totalMediumSolvedQues, totalMediumQuesCount, mediumProgress, mediumProgress.parentElement);
            updateProgress(totalHardSolvedQues, totalHardQuesCount, hardProgress, hardProgress.parentElement);

            const actualCounts = [
                {
                    label: "Overall Submissions", value: progressData.data.matchedUser.submitStats.totalSubmissionNum[0].submissions
                },
                {
                    label: "Overall Easy Submissions", value: progressData.data.matchedUser.submitStats.totalSubmissionNum[1].submissions
                },
                {
                    label: "Overall Medium Submissions", value: progressData.data.matchedUser.submitStats.totalSubmissionNum[2].submissions
                },
                {
                    label: "Overall Hard Submissions", value: progressData.data.matchedUser.submitStats.totalSubmissionNum[3].submissions
                }
            ];

            gridsProgress.innerHTML = actualCounts.map(
                data => {
                        return `   <div class="cards">
                                <h4>${data.label}</h4>
                                <p>${data.value}</p>
                            </div>
                        `
                }
            ).join("")
            

    }

    async function getProgressData(userNameInput){

        try{
                searchBtn.textContent = "Searching.."
                searchBtn.disabled = true;
                // progressContainer.style.display = "none";
                const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
                const targetUrl = 'https://leetcode.com/graphql/';
                const myHeaders = new Headers();
                myHeaders.append("content-type", "application/json");
                const graphql = JSON.stringify({
                query: `
                    query userSessionProgress($username: String!) {
                        allQuestionsCount {
                            difficulty
                            count
                        }

                        matchedUser(username: $username) {
                            submitStats {
                                acSubmissionNum {
                                    difficulty
                                    count
                                    submissions
                                }

                                totalSubmissionNum {
                                    difficulty
                                    count
                                    submissions
                                }
                            }
                        }
                    }
                `,
                variables: {
                    "username": `${userNameInput}`
                }
            });
            
            const requestOptions = {
                method: "POST",
                headers: myHeaders,
                body: graphql,
                redirect: "follow"
            };

            const response = await fetch(proxyUrl+targetUrl, requestOptions);
            if(!response.ok){
                    throw new Error("Unable to fetch")
            }
            const progressData = await response.json();
            console.log(progressData);
            statusContainer.style.display = "block";
            // progressContainer.style.display = "block";
            displayUserData(progressData);

        }
        catch(error){
            console.error("Error occurred:", error);
            gridsProgress.innerHTML = "<p>No Data Found</p>"
        }
        finally{
            searchBtn.textContent = "Search"
            searchBtn.disabled = false;
        }
    }

    function validateUserName(userNameInput){
        const userNameRegex = /^[a-zA-Z0-9_]{3,16}$/;
        const isMatching = userNameRegex.test(userNameInput);
        if(isMatching)
            return true;
        else
            
            {   alert("Invalid username");
                return false;}
    }

    searchBtn.addEventListener("click", function (){
        const userNameInput = userName.value;
        if(userNameInput.trim() === "")
           { alert("Insert any username first!");
             return;

           }

        if(validateUserName(userNameInput)){
            getProgressData(userNameInput)
        }
    })
})
    
