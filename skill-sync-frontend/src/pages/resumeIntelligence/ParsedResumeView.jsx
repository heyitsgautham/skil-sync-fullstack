import { Box, Link, Typography } from '@mui/material';
import SkillTags from '../../components/ui/SkillTags';
import { experienceText } from '../../services/skills';
import { color } from '../../theme';

const Section = ({ title, children }) => (
    <Box component="section" sx={{ pt: 3, mt: 3, borderTop: `1px solid ${color.line}` }}>
        <Typography variant="h2" sx={{ mb: 1.5 }}>
            {title}
        </Typography>
        {children}
    </Box>
);

const Entry = ({ title, meta, children }) => (
    <Box sx={{ '& + &': { mt: 2.5 }, maxWidth: '72ch' }}>
        <Typography variant="h3">{title}</Typography>
        {meta && (
            <Typography variant="body2" color="text.secondary">
                {meta}
            </Typography>
        )}
        {children}
    </Box>
);

const joined = (parts, separator = ', ') => parts.filter(Boolean).join(separator);

/** Everything read from one resume, open on the page so a student can check it at a glance. */
const ParsedResumeView = ({ parsedData }) => {
    if (!parsedData) return null;
    const { personal_info: person, summary, skills, experience, education, projects, certifications } = parsedData;
    const technical = [...(skills?.technical || []), ...(skills?.tools || [])];
    const allSkills = technical.length > 0 ? technical : parsedData.all_skills || [];
    return (
        <Box>
            <Typography variant="h1" component="h2">
                {person?.name || 'Your resume'}
            </Typography>
            {person && (
                <Typography color="text.secondary" sx={{ mt: 0.5, overflowWrap: 'anywhere' }}>
                    {joined([person.email, person.phone, person.location])}
                </Typography>
            )}
            {summary && <Typography sx={{ mt: 2, maxWidth: '72ch' }}>{summary}</Typography>}

            {(allSkills.length > 0 || skills?.soft?.length > 0) && (
                <Section title={`Skills, ${parsedData.all_skills?.length || allSkills.length}`}>
                    <SkillTags skills={allSkills} label="Skills" />
                    {skills?.soft?.length > 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25 }}>
                            Also {skills.soft.join(', ')}
                        </Typography>
                    )}
                </Section>
            )}
            {experience?.length > 0 && (
                <Section title={`Experience, ${experienceText(parsedData.total_experience_years).toLowerCase()}`}>
                    {experience.map((job, index) => (
                        <Entry
                            key={index}
                            title={joined([job.role, job.company], ' at ')}
                            meta={joined([
                                joined([job.start_date, job.end_date], ' to '),
                                job.duration_months && `${job.duration_months} months`,
                            ])}
                        >
                            {job.description && <Typography sx={{ mt: 0.5 }}>{job.description}</Typography>}
                            {job.key_achievements?.length > 0 && (
                                <Box component="ul" sx={{ pl: 2.5, my: 0.75 }}>
                                    {job.key_achievements.map((achievement) => (
                                        <Typography component="li" key={achievement}>
                                            {achievement}
                                        </Typography>
                                    ))}
                                </Box>
                            )}
                        </Entry>
                    ))}
                </Section>
            )}
            {education?.length > 0 && (
                <Section title="Education">
                    {education.map((entry, index) => (
                        <Entry
                            key={index}
                            title={joined([entry.degree, entry.field], ' in ')}
                            meta={joined([entry.institution, entry.year, entry.grade])}
                        />
                    ))}
                </Section>
            )}
            {projects?.length > 0 && (
                <Section title="Projects">
                    {projects.map((project, index) => (
                        <Entry key={index} title={project.name}>
                            {project.description && <Typography sx={{ mt: 0.25 }}>{project.description}</Typography>}
                            {project.technologies?.length > 0 && (
                                <Box sx={{ mt: 1 }}>
                                    <SkillTags skills={project.technologies} label={`${project.name} technologies`} />
                                </Box>
                            )}
                            {project.link && (
                                <Link href={project.link} target="_blank" rel="noopener noreferrer" variant="body2">
                                    View project
                                </Link>
                            )}
                        </Entry>
                    ))}
                </Section>
            )}
            {certifications?.length > 0 && (
                <Section title="Certifications">
                    {certifications.map((certification, index) => (
                        <Entry
                            key={index}
                            title={certification.name}
                            meta={joined([certification.issuer, certification.date])}
                        />
                    ))}
                </Section>
            )}
        </Box>
    );
};

export default ParsedResumeView;
