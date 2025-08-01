import { Row, Col, Button, Container } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { APP_ROUTES } from 'router/routes';

export default function TermConditionPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    return (
        <Container>
            <Row className="justify-content-center py-5">
                <Col md={12}>
                    <Row>
                        <Col md={4}> <h3 className="heading mb-4">{t("pages.termCondition.termtitle")}</h3></Col>
                        <Col md={{offset: 6, span:2 }}><Button variant="primary" className="w-50 rounded-0" onClick={()=>navigate(APP_ROUTES.REGISTER)} type="button">{t("common.button.back")}</Button></Col>
                    </Row>
                   
                    <h4>{t("pages.termCondition.introduction")}</h4>
                    <p>{t("pages.termCondition.introductionDescription")}</p>

                    <h4>{t("pages.termCondition.useOfService")}</h4>
                    <p>{t("pages.termCondition.useOfServiceDescription")}</p>

                    <h4>{t("pages.termCondition.accuracyOfInformation")}</h4>
                    <p>{t("pages.termCondition.accuracyOfInformationDescription")}</p>

                    <h4>{t("pages.termCondition.limitationOfLiability")}</h4>
                    <p>{t("pages.termCondition.limitationOfLiabilityDescription")}</p>

                    <h4>{t("pages.termCondition.changeOfTerms")}</h4>
                    <p>{t("pages.termCondition.changeOfTermsDescription")}</p>

                    <h4>{t("pages.termCondition.contactUs")}</h4>
                    <p>{t("pages.termCondition.contactUsDescription")}</p>
                </Col>
            </Row>
        </Container>
    );
}