-- ============================================================================
-- SmartHire Seed Data (11 Core Job Domains + Clearly Labeled Demo Records)
-- ============================================================================
USE smarthire_db;

INSERT IGNORE INTO job_domains (id, name, slug, description) VALUES
(1, 'Web Development', 'web-development', 'Building responsive websites and full-featured web applications.'),
(2, 'Frontend Development', 'frontend-development', 'Crafting modern user interfaces with HTML5, CSS3, JavaScript, and React.'),
(3, 'Backend Development', 'backend-development', 'Designing scalable REST APIs, databases, and server-side architectures.'),
(4, 'Full Stack Development', 'full-stack-development', 'End-to-end engineering across frontend interfaces and backend services.'),
(5, 'Data Science', 'data-science', 'Statistical analysis, data visualization, and predictive modeling.'),
(6, 'Artificial Intelligence', 'artificial-intelligence', 'LLM integration, NLP, computer vision, and intelligent automation.'),
(7, 'Machine Learning', 'machine-learning', 'Training, evaluating, and deploying supervised and unsupervised ML models.'),
(8, 'Cybersecurity', 'cybersecurity', 'Application security, vulnerability assessment, and network defense.'),
(9, 'Cloud Computing', 'cloud-computing', 'Cloud infrastructure, containers, CI/CD, and distributed services.'),
(10, 'Java Development', 'java-development', 'Enterprise backend services using Java, Spring Boot, and SQL.'),
(11, 'Python Development', 'python-development', 'Backend APIs, automation, and AI pipelines built with Python.');

-- Demo Companies (is_demo = TRUE so UI clearly marks them as preview/demo data)
INSERT IGNORE INTO companies (id, name, industry, description, headquarters_location, company_size, is_verified, is_demo) VALUES
(1, 'NovaStack Labs (Demo)', 'Cloud & SaaS', 'Developer tools and cloud workflow automation startup hiring engineering freshers.', 'Bengaluru, India', '50-200', TRUE, TRUE),
(2, 'Vertex AI Systems (Demo)', 'Artificial Intelligence', 'Applied AI company building document intelligence and enterprise copilots.', 'Hyderabad, India', '200-500', TRUE, TRUE),
(3, 'FinPulse Technologies (Demo)', 'FinTech', 'Modern payments and digital banking infrastructure built for scale.', 'Pune, India', '500+', TRUE, TRUE);

-- Demo Job Openings (is_demo = TRUE)
INSERT IGNORE INTO job_openings (id, company_id, domain_id, title, description, location, work_mode, min_qualification, experience_requirement, eligibility_criteria, salary_min, salary_max, application_deadline, status, is_demo) VALUES
(1, 1, 2, 'Junior Frontend Developer (Demo)', 'Build responsive React interfaces, integrate REST APIs, and collaborate with product designers.', 'Bengaluru, India', 'hybrid', 'B.Tech / B.E. / MCA / B.Sc CS (2024-2026)', 'Fresher (0-1 years)', '60%+ aggregate, strong JavaScript & React fundamentals.', 500000.00, 800000.00, '2026-12-31', 'open', TRUE),
(2, 2, 11, 'Associate Python & AI Developer (Demo)', 'Develop Flask/FastAPI microservices and integrate LLM workflows with MySQL.', 'Hyderabad, India', 'remote', 'B.Tech / M.Tech / MCA', 'Fresher (0-1 years)', 'Strong Python, SQL, and Git basics; AI project preferred.', 600000.00, 950000.00, '2026-12-31', 'open', TRUE),
(3, 3, 4, 'Graduate Full Stack Engineer (Demo)', 'Work across React frontend and Python/Java backend services for fintech products.', 'Pune, India', 'onsite', 'B.E. / B.Tech in CS/IT', 'Fresher (0-1 years)', 'Solid DSA, SQL, and web application project experience.', 650000.00, 1000000.00, '2026-12-31', 'open', TRUE);

INSERT IGNORE INTO required_skills (job_opening_id, skill_name, skill_type, importance, weight) VALUES
(1, 'HTML5', 'technical', 'mandatory', 1.00),
(1, 'CSS3', 'technical', 'mandatory', 1.00),
(1, 'JavaScript', 'language', 'mandatory', 1.50),
(1, 'React.js', 'framework', 'mandatory', 1.50),
(1, 'Git', 'tool', 'mandatory', 1.00),
(1, 'REST APIs', 'technical', 'preferred', 1.00),
(2, 'Python', 'language', 'mandatory', 1.50),
(2, 'Flask', 'framework', 'preferred', 1.20),
(2, 'MySQL', 'technical', 'mandatory', 1.20),
(2, 'REST APIs', 'technical', 'mandatory', 1.20),
(2, 'Git', 'tool', 'mandatory', 1.00),
(3, 'JavaScript', 'language', 'mandatory', 1.30),
(3, 'React.js', 'framework', 'mandatory', 1.30),
(3, 'Python', 'language', 'mandatory', 1.30),
(3, 'MySQL', 'technical', 'mandatory', 1.20);
