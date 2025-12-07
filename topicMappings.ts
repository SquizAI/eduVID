// This file maps the user-friendly topics from constants.ts 
// to the specific keys in the FL_standard_json files.
// This allows the app to fetch the correct learning objectives for a selected topic.

interface TopicMapping {
    [grade: string]: {
        [subject: string]: {
            [topic: string]: string[];
        };
    };
}

export const TOPIC_MAPPINGS: TopicMapping = {
    "7th Grade": {
        "Science": {
            "The Nature of Science": ["1.A", "2.A", "3.A", "4.A", "5.A", "6.A", "7.A", "8.A", "9.A", "10.A", "11.A", "12.A", "13.A", "14.A", "15.A", "16.A", "17.A", "18.A", "19.A", "20.A", "21.A"],
            "Genetics & Heredity": ["22.A", "23.A", "24.A", "25.A", "26.A", "27.A", "28.A", "29.A", "30.A", "31.A", "32.A", "33.A", "34.A", "35.A", "36.A", "37.A", "38.A", "39.A", "40.A", "41.A", "42.A"],
            "Evolution & Natural Selection": ["43.A", "44.A", "45.A", "46.A", "47.A", "48.A", "49.A", "50.A", "51.A", "52.A", "53.A", "54.A", "55.A", "56.A", "57.A", "58.A", "59.A", "60.A", "61.A", "62.A", "63.A", "64.A"],
            "Ecosystems & Energy Flow": ["65.A", "66.A", "67.A", "68.A", "69.A", "70.A", "71.A", "72.A", "73.A", "74.A", "75.A", "76.A", "77.A", "78.A", "79.A", "80.A", "81.A", "82.A", "83.A", "84.A", "85.A"],
        },
        "Civics": {
            "Foundations of Government": ["1.B", "2.B", "3.B", "4.B", "10.B", "11.B", "12.B", "13.B", "14.B", "15.B", "16.B", "17.B", "18.B", "19.B", "20.B", "21.B", "22.B"],
            "The U.S. Constitution": ["23.B", "24.B", "25.B", "26.B", "52.B", "53.B", "54.B", "55.B", "56.B", "57.B", "70.B", "71.B"],
            "Citizenship & The Bill of Rights": ["29.B", "30.B", "31.B", "32.B", "33.B", "34.B", "35.B", "36.B", "37.B"],
            "Branches of Government": ["7.B", "8.B", "9.B", "58.B", "59.B", "60.B", "61.B", "62.B", "63.B", "64.B"],
            "Law & The Justice System": ["27.B", "28.B", "38.B", "39.B", "65.B", "66.B", "67.B", "68.B", "69.B"],
            "Foreign & Domestic Policy": ["79.B", "80.B", "81.B", "82.B", "83.B", "84.B", "85.B", "86.B"],
        },
        "Math": {
            "The Real Number System": ["1.B", "2.B", "3.B", "4.B"],
            "Exponents & Scientific Notation": ["5.B", "6.B", "7.B", "8.B", "9.B", "10.B", "11.B"],
            "Algebraic Expressions & Equations": ["12.B", "13.B", "14.B", "15.B", "16.B", "17.B", "18.B", "19.B", "20.B", "21.B", "22.B"],
            "Linear Relationships & Slope": ["23.B", "24.B", "25.B", "26.B", "27.B", "28.B", "29.B", "30.B", "31.B", "32.B"],
            "Functions & Inequalities": ["33.B", "34.B", "37.B", "38.B", "39.B", "40.B", "41.B", "42.B"],
            "Systems of Equations": ["44.B", "45.B", "46.B", "47.B", "48.B", "49.B", "50.B"],
            "Data Analysis & Scatter Plots": ["51.B", "52.B", "53.B", "54.B", "55.B", "56.B"],
            "Probability": ["57.B", "58.B", "59.B", "60.B", "61.B", "62.B", "63.B"],
            "Pythagorean Theorem & Geometry": ["65.B", "66.B", "67.B", "68.B", "69.B", "70.B", "71.B", "72.B", "73.B", "74.B", "75.B", "76.B"],
            "Geometric Transformations": ["77.B", "78.B", "79.B", "80.B", "81.B", "82.B", "83.B", "84.B"],
        },
        "English Language Arts": {
            "Literary Analysis & Theme": ["2.A", "3.A", "6.A", "7.A", "18.A", "19.A", "45.A", "46.A", "47.A"],
            "Poetry & Figurative Language": ["4.A", "5.A", "20.A", "21.A"],
            "Informational & Explanatory Writing": ["8.A", "9.A", "10.A", "16.A", "17.A", "43.A", "44.A", "48.A", "49.A", "50.A", "51.A"],
            "Narrative Writing & Techniques": ["25.A", "26.A", "27.A"],
            "Argumentative Writing": ["34.A", "35.A", "36.A", "52.A", "53.A", "54.A", "55.A", "56.A"],
            "Research Skills": ["41.A", "42.A", "57.A", "58.A"],
        }
    },
    "9th Grade": {
        "World History": {
            "The Middle Ages": ["1.B", "2.B", "3.B", "4.B", "5.B", "6.B", "15.B"],
            "The Byzantine Empire & Islamic Civilizations": ["7.B", "14.B", "18.B", "19.B", "20.B"],
            "The Renaissance & Reformation": ["17.B", "18.B", "19.B", "20.B", "21.B", "22.B", "23.B", "24.B", "25.B", "26.B", "27.B", "28.B", "29.B", "30.B", "31.B", "32.B", "33.B"],
            "The Scientific Revolution & Age of Exploration": ["8.B", "9.B", "34.B", "35.B", "36.B", "37.B", "38.B"],
            "The Enlightenment & Age of Revolutions": ["44.B", "45.B", "46.B", "47.B", "48.B", "49.B", "50.B", "51.B", "52.B", "53.B"],
            "The Industrial Revolution & Imperialism": ["54.B", "55.B", "56.B", "57.B", "58.B", "59.B", "60.B", "61.B", "62.B", "63.B"],
            "The World Wars": ["65.B", "66.B", "67.B", "68.B", "69.B", "70.B", "71.B", "72.B", "73.B", "74.B", "75.B", "76.B", "77.B", "78.B"],
            "The Cold War & Modern Era": ["79.B", "80.B", "81.B", "82.B", "83.B", "84.B", "85.B", "86.B"],
        },
        "Math (Geometry)": {
            "Geometric Proofs & Constructions": ["1.B", "2.B", "3.B", "4.B", "5.B", "6.B", "7.B", "8.B", "9.B", "10.B"],
            "Transformations & Coordinate Geometry": ["11.B", "12.B", "13.B", "14.B", "15.B", "16.B", "17.B", "18.B", "19.B", "20.B", "21.B", "22.B", "30.B", "31.B", "32.B", "33.B", "34.B"],
            "Triangle Congruence & Theorems": ["23.B", "24.B", "25.B", "26.B", "27.B", "28.B", "29.B", "35.B", "36.B", "37.B", "38.B", "39.B", "40.B", "41.B"],
            "Quadrilaterals & Polygons": ["44.B", "45.B", "46.B", "47.B", "48.B", "49.B", "50.B"],
            "Circles & Trigonometry": ["65.B", "66.B", "67.B", "68.B", "69.B", "70.B", "71.B", "72.B", "73.B", "74.B", "75.B", "76.B", "77.B", "78.B", "79.B", "80.B"],
            "3D Figures & Volume": ["81.B", "82.B", "83.B", "84.B", "85.B", "86.B"],
        },
        "English Language Arts": {
            "Advanced Literary Analysis": ["1.A", "2.A", "3.A", "4.A", "7.A", "9.A", "10.A"],
            "Rhetorical Analysis": ["8.A", "3.A", "4.A", "44.A", "45.A", "46.A", "47.A"],
            "Comparing Arguments": ["5.A", "6.A"],
            "Narrative Development": ["17.A", "18.A", "19.A", "22.A", "23.A"],
            "Argumentative Writing": ["36.A", "37.A", "38.A", "39.A"],
            "Research & Synthesis": ["48.A", "49.A", "50.A", "51.A", "52.A", "53.A", "54.A", "55.A", "56.A", "57.A", "58.A", "63.A", "64.A"],
        }
    },
    "11th Grade": {
        "US Government": {
            "Foundations of American Democracy": ["1.A", "2.A", "3.A", "4.A", "5.A", "6.A", "7.A", "8.A", "9.A", "10.A", "11.A", "12.A", "13.A", "14.A", "15.A"],
            "The Three Branches of Government": ["43.A", "44.A", "45.A", "46.A", "47.A", "48.A", "49.A", "50.A", "51.A", "52.A", "53.A", "54.A"],
            "Civil Liberties & Civil Rights": ["16.A", "17.A", "22.A", "23.A", "24.A", "25.A", "28.A", "29.A", "30.A", "31.A", "32.A", "33.A"],
            "The Electoral Process": ["36.A", "37.A", "38.A", "39.A", "40.A"],
            "Political Parties & Public Policy": ["65.A", "66.A", "67.A", "68.A", "69.A", "70.A"],
            "Foreign Policy": ["76.A", "77.A", "78.A", "79.A", "80.A", "81.A", "82.A", "83.A", "84.A", "85.A"],
        },
        "Math (Pre-Calculus)": {
            "Advanced Function Analysis": ["1.A", "2.A", "3.A", "4.A", "5.A", "6.A", "7.A", "8.A", "9.A", "10.A", "11.A"],
            "Polynomial & Rational Functions": ["12.A", "13.A", "14.A", "15.A", "16.A", "17.A", "18.A", "19.A", "20.A"],
            "Exponential & Logarithmic Functions": ["22.A", "23.A", "24.A", "25.A", "26.A", "27.A", "28.A"],
            "Trigonometry & The Unit Circle": ["29.A", "30.A", "31.A", "32.A", "33.A", "34.A"],
            "Trigonometric Identities & Equations": ["35.A", "36.A", "37.A", "38.A", "39.A", "40.A", "41.A"],
            "Conic Sections": ["48.A", "49.A", "50.A", "51.A", "52.A", "53.A", "54.A", "55.A", "56.A", "57.A"],
            "Vectors & Parametric Equations": ["58.A", "59.A", "60.A", "61.A", "62.A", "63.A", "65.A", "66.A", "67.A"],
            "Complex Numbers & Polar Coordinates": ["68.A", "69.A", "70.A", "71.A", "72.A", "73.A", "74.A", "75.A", "76.A"],
            "Sequences, Series, & Limits": ["77.A", "78.A", "79.A", "80.A", "81.A", "82.A", "83.A", "84.A"],
        },
        "English Language Arts": {
            "Classical Rhetoric & Analysis": ["8.B", "9.B", "10.B", "11.B", "12.B", "13.B", "14.B"],
            "Universal Themes Across Literature": ["23.B", "24.B", "25.B", "26.B"],
            "Literary Movements & Poetry": ["30.B", "31.B", "32.B", "33.B", "65.B", "66.B", "67.B", "68.B"],
            "Figurative Language & Allegory": ["34.B", "35.B", "36.B", "37.B"],
            "Advanced Narrative Writing": ["54.B", "55.B", "56.B", "57.B", "58.B", "72.B", "73.B", "74.B"],
            "Literary Research & Synthesis": ["43.B", "59.B", "60.B", "61.B", "62.B", "63.B", "86.B"],
        }
    }
};