import { useState } from "react";
import {
  Spinner,
  Alert,
  Form,
  Button,
  Card,
  Row,
  Col,
  Accordion,
} from "react-bootstrap";
import "./DiabetesForm.css"; // optional for small custom animations

function DiabetesForm() {
  const [user, setUser] = useState({
    age: 30,
    gender: "female",
    pregnancies: 0,
    height: 170,
    weight: 70,
    familyHistory: "no",
    exercise: "yes",
    sugaryDrinks: "no",
    frequentUrination: "no",
    tiredness: "no",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
  };

  const generateModelData = () => {
    const heightM = user.height / 100;
    const bmi = user.weight / (heightM * heightM);

    let glucose = 90;
    if (user.frequentUrination === "yes") glucose += 15;
    if (user.sugaryDrinks === "yes") glucose += 10;
    if (user.tiredness === "yes") glucose += 10;

    let bloodPressure = 70;
    if (user.exercise === "no") bloodPressure += 10;
    if (bmi > 30) bloodPressure += 10;

    const skinThickness = 20;
    const insulin = 80;
    const dpf = user.familyHistory === "yes" ? 0.6 : 0.3;
    const pregnancies = user.gender === "female" ? parseInt(user.pregnancies) : 0;

    return {
      Pregnancies: pregnancies,
      Glucose: glucose,
      BloodPressure: bloodPressure,
      SkinThickness: skinThickness,
      Insulin: insulin,
      BMI: bmi,
      DiabetesPedigreeFunction: dpf,
      Age: parseInt(user.age),
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(generateModelData()),
      });

      if (!response.ok) throw new Error("Failed to fetch from API");
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light">
      <Card className="p-4 shadow-lg rounded" style={{ maxWidth: "650px", width: "100%" }}>
        <h2 className="mb-3 text-center">Diabetes Risk Checker</h2>

        {error && <Alert variant="danger" className="fade-in">{error}</Alert>}
        {result && (
          <Alert
            variant={result.prediction === 1 ? "danger" : "success"}
            className="fade-in"
          >
            <h5>Prediction: {result.prediction === 1 ? "High Risk" : "Low Risk"}</h5>
            <p>Probability: {(result.probability * 100).toFixed(2)}%</p>
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Accordion defaultActiveKey="0">
            {/* Basic Info */}
            <Accordion.Item eventKey="0">
              <Accordion.Header>Basic Info</Accordion.Header>
              <Accordion.Body>
                <Form.Group className="mb-3">
                  <Form.Label>Age</Form.Label>
                  <Form.Control
                    type="number"
                    name="age"
                    value={user.age}
                    onChange={handleChange}
                    min={1}
                    max={120}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Gender</Form.Label>
                  <Form.Select name="gender" value={user.gender} onChange={handleChange}>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                  </Form.Select>
                </Form.Group>

                {user.gender === "female" && (
                  <Form.Group className="mb-3">
                    <Form.Label>Number of Pregnancies</Form.Label>
                    <Form.Control
                      type="number"
                      name="pregnancies"
                      value={user.pregnancies}
                      onChange={handleChange}
                      min={0}
                    />
                  </Form.Group>
                )}
              </Accordion.Body>
            </Accordion.Item>

            {/* Body Info */}
            <Accordion.Item eventKey="1">
              <Accordion.Header>Body Info</Accordion.Header>
              <Accordion.Body>
                <Row className="mb-3">
                  <Col>
                    <Form.Label>Height (cm)</Form.Label>
                    <Form.Control
                      type="range"
                      name="height"
                      value={user.height}
                      onChange={handleChange}
                      min={100}
                      max={220}
                    />
                    <div>{user.height} cm</div>
                  </Col>
                  <Col>
                    <Form.Label>Weight (kg)</Form.Label>
                    <Form.Control
                      type="range"
                      name="weight"
                      value={user.weight}
                      onChange={handleChange}
                      min={30}
                      max={200}
                    />
                    <div>{user.weight} kg</div>
                  </Col>
                </Row>
              </Accordion.Body>
            </Accordion.Item>

            {/* Lifestyle & Symptoms */}
            <Accordion.Item eventKey="2">
              <Accordion.Header>Lifestyle & Symptoms</Accordion.Header>
              <Accordion.Body>
                <Row className="mb-3">
                  <Col>
                    <Form.Label>Family History?</Form.Label>
                    <Form.Select
                      name="familyHistory"
                      value={user.familyHistory}
                      onChange={handleChange}
                    >
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </Form.Select>
                  </Col>
                  <Col>
                    <Form.Label>Exercise Regularly?</Form.Label>
                    <Form.Select
                      name="exercise"
                      value={user.exercise}
                      onChange={handleChange}
                    >
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </Form.Select>
                  </Col>
                </Row>

                <Row className="mb-3">
                  <Col>
                    <Form.Label>Sugary Drinks Often?</Form.Label>
                    <Form.Select
                      name="sugaryDrinks"
                      value={user.sugaryDrinks}
                      onChange={handleChange}
                    >
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </Form.Select>
                  </Col>
                  <Col>
                    <Form.Label>Frequent Urination?</Form.Label>
                    <Form.Select
                      name="frequentUrination"
                      value={user.frequentUrination}
                      onChange={handleChange}
                    >
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </Form.Select>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Feeling Tired Frequently?</Form.Label>
                  <Form.Select name="tiredness" value={user.tiredness} onChange={handleChange}>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </Form.Select>
                </Form.Group>
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>

          <div className="d-grid mt-3">
            <Button variant="success" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                  />{" "}
                  Checking...
                </>
              ) : (
                "Check Risk"
              )}
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}

export default DiabetesForm;
