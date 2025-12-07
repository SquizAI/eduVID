export interface SubjectData {
    file: string;
    topics: string[];
}

export interface GradeData {
    [subject: string]: SubjectData;
}

export interface LessonData {
    [grade: string]: GradeData;
}

export const LESSON_DATA: LessonData = {
    "7th Grade": {
        "Science": {
            file: "7th_science.json",
            topics: [
                "The Nature of Science",
                "Genetics & Heredity",
                "Evolution & Natural Selection",
                "Ecosystems & Energy Flow",
            ]
        },
        "Civics": {
            file: "7th_civics.json",
            topics: [
                "Foundations of Government",
                "The U.S. Constitution",
                "Citizenship & The Bill of Rights",
                "Branches of Government",
                "Law & The Justice System",
                "Foreign & Domestic Policy",
            ]
        },
        "Math": {
            file: "7th_math.json",
            topics: [
                "The Real Number System",
                "Exponents & Scientific Notation",
                "Algebraic Expressions & Equations",
                "Linear Relationships & Slope",
                "Functions & Inequalities",
                "Systems of Equations",
                "Data Analysis & Scatter Plots",
                "Probability",
                "Pythagorean Theorem & Geometry",
                "Geometric Transformations",
            ]
        },
        "English Language Arts": {
            file: "7th_ela.json",
            topics: [
                "Literary Analysis & Theme",
                "Poetry & Figurative Language",
                "Informational & Explanatory Writing",
                "Narrative Writing & Techniques",
                "Argumentative Writing",
                "Research Skills",
            ]
        }
    },
    "9th Grade": {
        "World History": {
            file: "9th_history.json",
            topics: [
                "The Middle Ages",
                "The Byzantine Empire & Islamic Civilizations",
                "The Renaissance & Reformation",
                "The Scientific Revolution & Age of Exploration",
                "The Enlightenment & Age of Revolutions",
                "The Industrial Revolution & Imperialism",
                "The World Wars",
                "The Cold War & Modern Era",
            ]
        },
        "Math (Geometry)": {
            file: "9th_math.json",
            topics: [
                "Geometric Proofs & Constructions",
                "Transformations & Coordinate Geometry",
                "Triangle Congruence & Theorems",
                "Quadrilaterals & Polygons",
                "Circles & Trigonometry",
                "3D Figures & Volume",
            ]
        },
        "English Language Arts": {
            file: "9th_ela.json",
            topics: [
                "Advanced Literary Analysis",
                "Rhetorical Analysis",
                "Comparing Arguments",
                "Narrative Development",
                "Argumentative Writing",
                "Research & Synthesis",
            ]
        }
    },
    "11th Grade": {
        "US Government": {
            file: "11th_civics.json",
            topics: [
                "Foundations of American Democracy",
                "The Three Branches of Government",
                "Civil Liberties & Civil Rights",
                "The Electoral Process",
                "Political Parties & Public Policy",
                "Foreign Policy",
            ]
        },
        "Math (Pre-Calculus)": {
            file: "11th_math.json",
            topics: [
                "Advanced Function Analysis",
                "Polynomial & Rational Functions",
                "Exponential & Logarithmic Functions",
                "Trigonometry & The Unit Circle",
                "Trigonometric Identities & Equations",
                "Conic Sections",
                "Vectors & Parametric Equations",
                "Complex Numbers & Polar Coordinates",
                "Sequences, Series, & Limits",
            ]
        },
        "English Language Arts": {
            file: "11th_ela.json",
            topics: [
                "Classical Rhetoric & Analysis",
                "Universal Themes Across Literature",
                "Literary Movements & Poetry",
                "Figurative Language & Allegory",
                "Advanced Narrative Writing",
                "Literary Research & Synthesis",
            ]
        }
    }
};

export const VISUAL_STYLES = [
    'Pixar Animation',
    'Claymation',
    'Watercolor',
    'Anime',
    'Documentary Film',
    'Low Poly 3D',
    'Comic Book',
    'Minimalist Infographic',
];
