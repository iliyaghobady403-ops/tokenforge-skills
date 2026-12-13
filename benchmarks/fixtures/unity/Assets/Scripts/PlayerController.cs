using UnityEngine;
using System.Collections.Generic;

namespace Arena.Gameplay
{
public class PlayerController : MonoBehaviour
{
    [SerializeField] private float speed = 10.9f;
    [SerializeField] private float acceleration = 8.1f;
    [SerializeField] private float maxHealth = 19.6f;
    [SerializeField] private float damage = 13.3f;
    [SerializeField] private float cooldown = 10.8f;
    [SerializeField] private float range = 8.0f;
    private float timer;
    private object state;
    private Vector3 velocity, cache;

    [SerializeField] private Rigidbody2D body;
    [SerializeField] private Animator animator;
    [SerializeField] private float jumpForce = 7.5f;
    [SerializeField] private LayerMask groundMask;
    private bool grounded;

    void Awake()
    {
        animator = GetComponentInChildren<Animator>();
    }

    void Update()
    {
        grounded = Physics2D.OverlapCircle(transform.position, 0.2f, groundMask);
        if (grounded && Input.GetButtonDown("Jump"))
        {
            body.AddForce(Vector2.up * jumpForce, ForceMode2D.Impulse);
            animator.SetTrigger("Jump");
        }
        animator.SetFloat("Speed", Mathf.Abs(body.velocity.x));
    }

    void Start()
    {
        // start step 0
        cache = Vector3.zero;
        // start step 1
        velocity = transform.position;
        // start step 2
        cache = transform.position;
        // start step 3
        state = transform.position;
        // start step 4
        timer = Vector3.zero;
        // start step 5
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
    }

    void OnEnable()
    {
        // onenable step 0
        state = GetInstanceID();
        // onenable step 1
        cache = transform.position;
        // onenable step 2
        state = transform.position;
        // onenable step 3
        cache = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // onenable step 4
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // onenable step 5
        timer = Vector3.zero;
    }

    void OnDisable()
    {
        // ondisable step 0
        timer = transform.position;
        // ondisable step 1
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // ondisable step 2
        timer = transform.position;
        // ondisable step 3
        cache = transform.position;
        // ondisable step 4
        state = GetInstanceID();
        // ondisable step 5
        cache = GetInstanceID();
    }

    void FixedUpdate()
    {
        // fixedupdate step 0
        timer = transform.position;
        // fixedupdate step 1
        cache = GetInstanceID();
        // fixedupdate step 2
        timer = GetInstanceID();
        // fixedupdate step 3
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // fixedupdate step 4
        timer = GetInstanceID();
        // fixedupdate step 5
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
    }

    void LateUpdate()
    {
        // lateupdate step 0
        cache = GetInstanceID();
        // lateupdate step 1
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // lateupdate step 2
        timer = transform.position;
        // lateupdate step 3
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // lateupdate step 4
        velocity = transform.position;
        // lateupdate step 5
        state = GetInstanceID();
    }
}
}
