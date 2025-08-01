import { useTranslation } from 'react-i18next';

export default function NotFoundPage() {
    const { t } = useTranslation();
    return (
        <>
            <div className="d-flex align-items-center justify-content-center vh-100">
                <div className="text-center">
                    <h1 className="display-1 fw-bold">{t("pages.notFound.notFound")}</h1>
                    <p className="fs-3"> <span className="text-danger">{t("pages.notFound.opps")}</span> {t("pages.notFound.pageNotFound")}</p>
                    <p className="lead">
                    {t("pages.notFound.pageDoesNotExists")}
                    </p>
                    <a href="/" className="btn btn-primary">{t("common.button.goHome")}</a>
                </div>
            </div>
        </>
    );
}